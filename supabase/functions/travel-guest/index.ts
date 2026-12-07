import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const allowedOrigins = new Set(["https://primewebs.site", "https://www.primewebs.site", "https://goholiday.es", "https://www.goholiday.es"]);
const json = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });

function constantTimeEqual(a: string, b: string) {
  const x = new TextEncoder().encode(a), y = new TextEncoder().encode(b);
  if (x.length !== y.length) return false;
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}
async function sha256(value: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest)).map(x => x.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return json(405, { error: "Method not allowed." });
  const origin = req.headers.get("origin") || "";
  if (!allowedOrigins.has(origin)) return json(403, { error: "Origin not allowed." });

  const internalSecret = Deno.env.get("EDGE_INTERNAL_SECRET") || "";
  const suppliedSecret = req.headers.get("x-edge-internal-secret") || "";
  if (!internalSecret || !constantTimeEqual(internalSecret, suppliedSecret)) return json(401, { error: "Unauthorized." });

  const visitorToken = req.headers.get("x-travel-guest-token") || "";
  if (!/^[A-Za-z0-9_-]{40,60}$/.test(visitorToken)) return json(401, { error: "Guest session is invalid." });

  const url = Deno.env.get("SUPABASE_URL") || "";
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  if (!url || !serviceKey) return json(503, { error: "Travel database is not configured." });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json(400, { error: "Invalid JSON." });
  }
  if (!body || typeof body !== "object" || Array.isArray(body) || !["save_search", "save_profile"].includes(String(body.action))) {
    return json(400, { error: "Invalid travel action." });
  }
  if (body.action === "save_search" && (!body.search || typeof body.search !== "object" || Array.isArray(body.search))) {
    return json(400, { error: "Invalid travel search." });
  }

  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const visitorHash = await sha256(visitorToken);
  const ip = req.headers.get("x-travel-client-ip") || "unknown";
  const ipHash = await sha256(ip);
  const language = typeof body.language === "string" ? body.language.slice(0, 8) : "en";
  const payload = body.action === "save_search" ? body.search : body;

  const { data, error } = await admin.rpc("travel_guest_write", {
    p_action: String(body.action),
    p_visitor_hash: visitorHash,
    p_ip_hash: ipHash,
    p_language: language,
    p_payload: payload
  });
  if (error) {
    const message = String(error.message || "");
    if (message.includes("TRAVEL_RATE_LIMIT")) return json(429, { error: "Too many travel requests. Please try again shortly." });
    if (message.startsWith("INVALID_")) return json(400, { error: "Travel details are invalid." });
    if (message.includes("UNAUTHORIZED_TRAVEL_WRITE")) return json(401, { error: "Unauthorized." });
    return json(503, { error: "Travel data could not be saved." });
  }
  return json(200, (data && typeof data === "object" ? data : { ok: true }) as Record<string, unknown>);
});
