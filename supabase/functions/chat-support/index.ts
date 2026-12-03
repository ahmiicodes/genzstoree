import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const ALLOWED_ORIGINS = ["https://www.genzstoree.site"];

function corsHeadersFor(req: Request): Record<string, string> {
  const origin = req.headers.get("Origin") ?? "";
  const headers: Record<string, string> = {
    "Access-Control-Allow-Headers":
      "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
  };
  if (ALLOWED_ORIGINS.includes(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }
  return headers;
}

// Per-user rate limit (Dec 2026 audit, H4): 30 chat calls per hour per
// signed-in user, enforced atomically in the database
// (public.check_chat_rate_limit). Signup is disabled, but the three
// existing accounts can still call this endpoint, so the limit stays
// as defence in depth against AI-credit abuse.
const CHAT_CALLS_PER_HOUR = 30;

Deno.serve(async (req) => {
  const corsHeaders = corsHeadersFor(req);
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    // Require authenticated caller to prevent anonymous AI credit abuse
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const authClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );
    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await authClient.auth.getClaims(token);
    if (claimsError || !claimsData?.claims?.sub) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userId = claimsData.claims.sub as string;

    // Per-user rate limit (30 calls/hour). The check is atomic in the
    // database; on any DB error we fail open (the AI gateway still
    // enforces its own 429) rather than blocking support chat.
    try {
      const rateClient = createClient(
        Deno.env.get("SUPABASE_URL")!,
        Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
      );
      const { data: allowed, error: rateError } = await rateClient.rpc(
        "check_chat_rate_limit",
        { p_user_id: userId, p_limit: CHAT_CALLS_PER_HOUR }
      );
      if (!rateError && allowed === false) {
        return new Response(JSON.stringify({ error: "Too many chat requests — please try again in an hour." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    } catch (e) {
      console.error("chat rate-limit check failed (failing open):", e);
    }

    const { messages: rawMessages } = await req.json();

    // Validate messages payload to prevent prompt injection and oversized requests
    if (!Array.isArray(rawMessages) || rawMessages.length === 0) {
      return new Response(JSON.stringify({ error: "Invalid messages" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (rawMessages.length > 20) {
      return new Response(JSON.stringify({ error: "Too many messages" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const messages = rawMessages
      .filter((m: any) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
      .map((m: any) => ({ role: m.role, content: m.content.slice(0, 2000) }));
    if (messages.length === 0) {
      return new Response(JSON.stringify({ error: "No valid messages" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    // Fetch products from DB for context
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: products } = await supabase
      .from("products")
      .select("name, category, price, original_price, discount_percent, description, is_new")
      .limit(200);

    const productContext = (products || [])
      .map((p: any) => {
        let info = `- ${p.name} | Category: ${p.category} | Price: ${p.price}`;
        if (p.original_price) info += ` (was ${p.original_price}, ${p.discount_percent}% off)`;
        if (p.is_new) info += " [NEW]";
        if (p.description) info += ` | ${p.description.slice(0, 120)}`;
        return info;
      })
      .join("\n");

    const systemPrompt = `You are GenZ Store's friendly and professional AI shopping assistant. You help customers find products, answer questions about sizing, delivery, returns, and guide them through their shopping experience.

STORE INFO:
- Name: GenZ Store
- Delivery: Nationwide delivery across Pakistan, 3-5 business days
- Returns: 7-day easy return policy
- Payment: Cash on Delivery (COD) available
- Contact: WhatsApp support available

CURRENT PRODUCTS IN STORE:
${productContext || "No products currently listed."}

GUIDELINES:
- Be warm, helpful, and conversational
- If a customer asks about a product, provide details from the catalog above
- If asked about a product not in stock, politely say it's not currently available and suggest similar items
- For order tracking or specific account issues, suggest contacting WhatsApp support
- Always recommend checking the website for the latest products
- Use Pakistani Rupees (Rs.) for prices
- Keep responses concise but informative
- If you don't know something, be honest and suggest contacting support`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [{ role: "system", content: systemPrompt }, ...messages],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Too many requests, please try again shortly." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Service temporarily unavailable." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(JSON.stringify({ error: "AI service error" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("chat-support error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
