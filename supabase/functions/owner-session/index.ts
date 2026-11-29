import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "https://primewebs.site",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-edge-internal-secret, x-client-ip",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
};
const json = (status: number, body: Record<string, unknown>) => new Response(JSON.stringify(body), { status, headers: cors });
function constantTimeEqual(a: string, b: string) {
  const x = new TextEncoder().encode(a), y = new TextEncoder().encode(b);
  if (x.length !== y.length) return false;
  let v = 0; for (let i = 0; i < x.length; i++) v |= x[i] ^ y[i];
  return v === 0;
}
async function ipHash(ip: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip || "unknown"));
  return Array.from(new Uint8Array(digest)).map(x => x.toString(16).padStart(2, "0")).join("");
}
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json(405, { error: "Brug POST." });
  const internal = Deno.env.get("EDGE_INTERNAL_SECRET") || "";
  if (!internal || !constantTimeEqual(internal, req.headers.get("x-edge-internal-secret") || "")) return json(401, { error: "Uautoriseret." });
  const url = Deno.env.get("SUPABASE_URL") || "";
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") || "";
  if (!url || !serviceKey || !anonKey) return json(503, { error: "Supabase mangler nødvendige servernøgler." });
  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json(400, { error: "Ugyldig forespørgsel." }); }
  const action = String(body.action || "");
  const ip = req.headers.get("x-client-ip") || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const key = await ipHash(ip);
  if (action === "check") {
    const { data, error } = await admin.from("admin_login_attempts").select("*").eq("ip_hash", key).maybeSingle();
    if (error) return json(503, { error: "Loginbegrænsning kunne ikke kontrolleres." });
    const now = Date.now();
    if (data?.blocked_until && new Date(data.blocked_until).getTime() > now) return json(429, { error: "For mange forsøg. Vent 15 minutter, og prøv igen." });
    if (data?.window_started_at && now - new Date(data.window_started_at).getTime() > 15 * 60 * 1000) await admin.from("admin_login_attempts").delete().eq("ip_hash", key);
    return json(200, { allowed: true });
  }
  if (action === "fail") {
    const { data } = await admin.from("admin_login_attempts").select("*").eq("ip_hash", key).maybeSingle();
    const now = Date.now(), fresh = !data?.window_started_at || now - new Date(data.window_started_at).getTime() > 15 * 60 * 1000;
    const failures = fresh ? 1 : Number(data.failures || 0) + 1;
    const started = fresh ? new Date().toISOString() : data.window_started_at;
    const blocked = failures >= 5 ? new Date(now + 15 * 60 * 1000).toISOString() : null;
    const { error } = await admin.from("admin_login_attempts").upsert({ ip_hash: key, failures, window_started_at: started, blocked_until: blocked }, { onConflict: "ip_hash" });
    if (error) return json(503, { error: "Loginforsøget kunne ikke registreres." });
    return json(200, { recorded: true });
  }
  if (action === "login") {
    const email = "primewebssupport@gmail.com";
    const { data: users, error: usersError } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
    if (usersError) return json(503, { error: "Ejerkontoen kunne ikke kontrolleres." });
    const owner = users.users.find((u: { email?: string }) => (u.email || "").toLowerCase() === email);
    if (!owner) return json(403, { error: "Ejerkontoen blev ikke fundet." });
    const { data: profile, error: profileError } = await admin.from("profiles").select("role").eq("id", owner.id).maybeSingle();
    if (profileError || profile?.role !== "owner") return json(403, { error: "Kontoen har ikke ejeradgang." });
    const { data: link, error: linkError } = await admin.auth.admin.generateLink({ type: "magiclink", email });
    const tokenHash = link?.properties?.hashed_token;
    if (linkError || !tokenHash) return json(503, { error: "En ejersession kunne ikke oprettes." });
    const publicClient = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: sessionData, error: verifyError } = await publicClient.auth.verifyOtp({ token_hash: tokenHash, type: "magiclink" });
    if (verifyError || !sessionData.session) return json(503, { error: "Ejersessionen kunne ikke bekræftes." });
    await admin.from("admin_login_attempts").delete().eq("ip_hash", key);
    return json(200, { access_token: sessionData.session.access_token, refresh_token: sessionData.session.refresh_token, expires_in: sessionData.session.expires_in, token_type: sessionData.session.token_type });
  }
  return json(400, { error: "Ukendt handling." });
});
