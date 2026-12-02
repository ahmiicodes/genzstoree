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

    // Rotate to a fresh one-time password for this login and return it
    // to the PIN-verified client, which signs in with it immediately.
    // NOTE: generateLink is NOT used here on purpose — this project's
    // Auth schema is missing the expires_at column on
    // auth.one_time_tokens (a GoTrue migration never ran), so magic-link
    // generation fails server-side. Password sign-in does not touch
    // that table, and the password is rotated on every login.
    const oneTimePass = crypto.randomUUID() + crypto.randomUUID();
    const { error: pwErr } = await supabaseAdmin.auth.admin.updateUserById(
      adminUser.id,
      { password: oneTimePass }
    );

    if (pwErr) throw pwErr;

    return new Response(
      JSON.stringify({ email: adminEmail, password: oneTimePass }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err.message || "Server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
