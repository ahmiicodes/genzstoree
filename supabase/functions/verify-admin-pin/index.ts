import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { pin } = await req.json();
    const adminPin = Deno.env.get("ADMIN_PIN");
    const adminEmail = Deno.env.get("ADMIN_EMAIL");

    if (!adminPin || !adminEmail) {
      return new Response(
        JSON.stringify({ error: "Server misconfigured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!pin || pin !== adminPin) {
      return new Response(
        JSON.stringify({ error: "Invalid PIN" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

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

    return new Response(
      JSON.stringify({ token_hash: tokenHash }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err.message || "Server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
