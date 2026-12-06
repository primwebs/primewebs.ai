import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const allowedOrigins = new Set(["https://primewebs.site", "https://www.primewebs.site"]);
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
function validDate(value: unknown) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(value + "T00:00:00Z");
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}
function cleanText(value: unknown, max = 120): string | null {
  if (typeof value !== "string") return null;
  const v = value.trim();
  return v ? v.slice(0, max) : null;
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

  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const db = admin.schema("travel_private");
  const ip = req.headers.get("x-travel-client-ip") || "unknown";
  const ipHash = await sha256(ip);
  const now = Date.now();
  const { data: limitRow, error: limitReadError } = await db.from("api_rate_limits").select("*").eq("ip_hash", ipHash).maybeSingle();
  if (limitReadError) return json(503, { error: "Rate limit check unavailable." });
  const windowFresh = !limitRow?.window_started_at || now - new Date(limitRow.window_started_at).getTime() >= 60_000;
  const count = windowFresh ? 1 : Number(limitRow.request_count || 0) + 1;
  if (!windowFresh && (limitRow.blocked_until && new Date(limitRow.blocked_until).getTime() > now || count > 30)) {
    return json(429, { error: "Too many travel requests. Please try again shortly." });
  }
  const { error: limitWriteError } = await db.from("api_rate_limits").upsert({
    ip_hash: ipHash,
    window_started_at: windowFresh ? new Date(now).toISOString() : limitRow.window_started_at,
    request_count: count,
    blocked_until: null,
    updated_at: new Date(now).toISOString()
  }, { onConflict: "ip_hash" });
  if (limitWriteError) return json(503, { error: "Rate limit could not be recorded." });

  const visitorHash = await sha256(visitorToken);
  const action = body.action;
  const language = cleanText(body.language, 8) || "en";
  const { data: profile, error: profileError } = await db.from("customer_profiles").upsert({
    visitor_key_hash: visitorHash,
    preferred_language: language
  }, { onConflict: "visitor_key_hash" }).select("id").single();
  if (profileError || !profile?.id) return json(503, { error: "Guest profile could not be saved." });

  if (action === "save_search") {
    const s = body.search as Record<string, unknown> | undefined;
    if (!s || !["flights", "stays", "packages"].includes(String(s.type))) return json(400, { error: "Unsupported travel search." });
    const type = String(s.type);
    const trip = type === "stays" ? "stay" : String(s.tripType || "roundtrip");
    if (!["roundtrip", "oneway", "multicity", "stay"].includes(trip)) return json(400, { error: "Unsupported trip type." });
    const departure = s.departureDate;
    const returnDate = s.returnDate ?? null;
    if (!validDate(departure) || (returnDate !== null && !validDate(returnDate))) return json(400, { error: "Invalid travel dates." });
    if (returnDate && String(returnDate) < String(departure)) return json(400, { error: "Return date precedes departure." });
    if (type === "stays" && (!returnDate || String(returnDate) <= String(departure))) return json(400, { error: "Check-out must be after check-in." });
    const destination = s.destination as Record<string, unknown> | undefined;
    const originData = s.origin as Record<string, unknown> | null | undefined;
    const destName = cleanText(destination?.name, 120);
    const origName = cleanText(originData?.name, 120);
    const iata = (v: unknown) => typeof v === "string" && /^[A-Z]{3}$/.test(v) ? v : null;
    const viaName = cleanText(s.viaName, 120);
    if (!destName || (type !== "stays" && !origName)) return json(400, { error: "Origin and destination are required." });
    if (trip === "multicity" && !viaName) return json(400, { error: "A multi-city stop is required." });
    const adults = Number(s.adults ?? 1), children = Number(s.children ?? 0), infants = Number(s.infants ?? 0), rooms = Number(s.rooms ?? 1);
    if (!Number.isInteger(adults) || adults < 1 || adults > 9 || !Number.isInteger(children) || children < 0 || children > 8 || !Number.isInteger(infants) || infants < 0 || infants > 8 || !Number.isInteger(rooms) || rooms < 1 || rooms > 8) {
      return json(400, { error: "Traveller or room count is invalid." });
    }
    const cabin = type === "stays" ? null : String(s.cabin || "economy");
    if (cabin && !["economy", "premium_economy", "business", "first"].includes(cabin)) return json(400, { error: "Cabin class is invalid." });
    const { error } = await db.from("searches").insert({
      customer_profile_id: profile.id,
      visitor_key_hash: visitorHash,
      product_type: type,
      trip_type: trip,
      origin_name: type === "stays" ? null : origName,
      origin_iata: type === "stays" ? null : iata(originData?.iataCode),
      destination_name: destName,
      destination_iata: iata(destination?.iataCode),
      via_name: trip === "multicity" ? viaName : null,
      via_iata: trip === "multicity" ? iata(s.viaIata) : null,
      direct_only: s.directOnly === true,
      departure_date: departure,
      return_date: returnDate,
      adults, children, infants, rooms, cabin,
      currency: "EUR",
      expires_at: new Date(now + 180 * 24 * 60 * 60 * 1000).toISOString()
    });
    if (error) return json(503, { error: "Search history could not be saved." });
    return json(200, { ok: true, saved: "search" });
  }

  if (action === "save_profile") {
    const firstName = cleanText(body.firstName, 100);
    const lastName = cleanText(body.lastName, 100);
    const email = cleanText(body.email, 254)?.toLowerCase() || null;
    const phone = cleanText(body.phone, 40);
    const countryCode = cleanText(body.countryCode, 2)?.toUpperCase() || null;
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json(400, { error: "Email address is invalid." });
    if (countryCode && !/^[A-Z]{2}$/.test(countryCode)) return json(400, { error: "Country code is invalid." });
    const { error } = await db.from("customer_profiles").update({
      first_name: firstName,
      last_name: lastName,
      email,
      phone,
      country_code: countryCode,
      marketing_consent_at: body.marketingConsent === true ? new Date().toISOString() : null,
      preferred_language: language,
      updated_at: new Date().toISOString()
    }).eq("id", profile.id);
    if (error) return json(503, { error: "Customer details could not be saved." });
    return json(200, { ok: true, saved: "profile" });
  }

  return json(400, { error: "Unknown travel action." });
});
