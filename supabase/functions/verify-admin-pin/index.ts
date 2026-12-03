import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// Security (Dec 2026 audit, C3/M2): the admin PIN is the only gate to a
// full admin session, and this endpoint used to allow unlimited guesses
// from any website (CORS *). Now:
//  * CORS is restricted to the live storefront origin.
//  * Failed attempts are tracked per client IP in admin_login_attempts:
//    5 failures -> 30-minute lockout. The error stays a generic
//    "Invalid PIN" so a locked-out attacker learns nothing new.
//  * The PIN is compared in constant time (no early-exit string compare).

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

const MAX_FAILURES = 5;
const LOCKOUT_MINUTES = 30;

// Constant-time comparison: no early exit, same work for any input of
// the same length; different lengths still take the same path.
function constantTimeEqual(a: string, b: string): boolean {
  const aBuf = new TextEncoder().encode(a);
  const bBuf = new TextEncoder().encode(b);
  const len = Math.max(aBuf.length, bBuf.length);
  let diff = aBuf.length ^ bBuf.length;
  for (let i = 0; i < len; i++) {
    diff |= (aBuf[i] ?? 0) ^ (bBuf[i] ?? 0);
  }
  return diff === 0;
}

function clientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("cf-connecting-ip") ?? "unknown";
}

Deno.serve(async (req) => {
  const corsHeaders = corsHeadersFor(req);
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const json = (body: unknown, status: number) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  try {
    const { pin } = await req.json();
    const adminPin = Deno.env.get("ADMIN_PIN");
    const adminEmail = Deno.env.get("ADMIN_EMAIL");

    if (!adminPin || !adminEmail) {
      return json({ error: "Server misconfigured" }, 500);
    }

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // --- Brute-force lockout (per client IP) ---
    const ip = clientIp(req);
    const { data: attempt } = await supabaseAdmin
      .from("admin_login_attempts")
      .select("attempts, locked_until")
      .eq("ip", ip)
      .maybeSingle();

    if (attempt?.locked_until && new Date(attempt.locked_until) > new Date()) {
      // Deliberately the same generic error as a wrong PIN.
      return json({ error: "Invalid PIN" }, 401);
    }

    const recordFailure = async () => {
      const now = new Date();
      const failures = (attempt?.attempts ?? 0) + 1;
      const lockedUntil =
        failures >= MAX_FAILURES
          ? new Date(now.getTime() + LOCKOUT_MINUTES * 60 * 1000).toISOString()
          : null;
      if (attempt) {
        await supabaseAdmin
          .from("admin_login_attempts")
          .update({
            attempts: failures,
            locked_until: lockedUntil,
            updated_at: now.toISOString(),
          })
          .eq("ip", ip);
      } else {
        await supabaseAdmin.from("admin_login_attempts").insert({
          ip,
          attempts: failures,
          first_attempt_at: now.toISOString(),
          locked_until: lockedUntil,
        });
      }
      if (lockedUntil) {
        console.warn("Admin PIN lockout", { ip, failures });
      }
    };

    if (!pin || typeof pin !== "string" || !constantTimeEqual(pin, adminPin)) {
      await recordFailure();
      return json({ error: "Invalid PIN" }, 401);
    }

    // Success: clear the attempt record for this IP.
    if (attempt) {
      await supabaseAdmin.from("admin_login_attempts").delete().eq("ip", ip);
    }

    // Ensure admin user exists
    const { data: users } = await supabaseAdmin.auth.admin.listUsers();
    let adminUser = users?.users?.find((u) => u.email === adminEmail);

    if (!adminUser) {
      const randomPass = crypto.randomUUID() + crypto.randomUUID();
      const { data: created, error: createErr } =
        await supabaseAdmin.auth.admin.createUser({
          email: adminEmail,
          password: randomPass,
          email_confirm: true,
        });
      if (createErr) throw createErr;
      adminUser = created.user;
    }

    // Generate magic link token
    const { data: linkData, error: linkErr } =
      await supabaseAdmin.auth.admin.generateLink({
        type: "magiclink",
        email: adminEmail,
      });

    if (linkErr) throw linkErr;

    const tokenHash = linkData.properties?.hashed_token;

    return json({ token_hash: tokenHash }, 200);
  } catch (err) {
    return json(
      { error: err instanceof Error ? err.message : "Server error" },
      500
    );
  }
});
