// PRIME WEBS AI — dedicated Claude 3D scene director.
// Gemini remains responsible for website JSON and the website chat.
// Claude receives only the business brief and creates a six-beat visual journey plan.
const ANTHROPIC_MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-5";
const ANTHROPIC_API_KEY = String(process.env.ANTHROPIC_API_KEY || process.env.anthropec_api_key || "").trim();
const ALLOWED_JOURNEYS = new Set(["barber","home","clothing","gym","restaurant","automotive","trade","generic"]);

function parseJSON(value) {
  const text = String(value || "").trim().replace(/^\x60\x60\x60(?:json)?\s*/i, "").replace(/\s*\x60\x60\x60$/, "");
  const start = text.indexOf("{"), end = text.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("Claude returnerede ikke en gyldig 3D-plan.");
  return JSON.parse(text.slice(start, end + 1));
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "Brug POST til 3D-scenedirektøren." });
  const supabaseUrl = String(process.env.SUPABASE_URL || "").trim();
  const publishableKey = String(process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || "").trim();
  const authorization = String((req.headers || {}).authorization || "");
  const token = authorization.toLowerCase().startsWith("bearer ") ? authorization.slice(7).trim() : "";
  if (!supabaseUrl || !publishableKey) return res.status(503).json({ error: "Supabase-serverkonfigurationen mangler." });
  if (!token) return res.status(401).json({ error: "Log ind for at bruge 3D-scenedirektøren." });
  try {
    const verified = await fetch(supabaseUrl + "/auth/v1/user", { headers: { apikey: publishableKey, Authorization: "Bearer " + token } });
    if (!verified.ok) return res.status(401).json({ error: "Din login-session er udløbet." });
  } catch (_) {
    return res.status(503).json({ error: "Kunne ikke kontrollere din login-session." });
  }
  if (!ANTHROPIC_API_KEY) return res.status(503).json({ error: "Claude 3D-scenedirektøren mangler ANTHROPIC_API_KEY i Vercel." });
  const body = req.body || {};
  const brief = {
    businessName: String(body.businessName || "").slice(0, 160),
    description: String(body.description || "").slice(0, 2400),
    industry: String(body.industry || "").slice(0, 100),
    services: String(body.services || "").slice(0, 700),
    language: String(body.language || "da").slice(0, 12),
    journey: String(body.journey || "generic").slice(0, 24)
  };
  if (!brief.businessName && !brief.description) return res.status(400).json({ error: "Virksomhedsbeskrivelsen mangler." });
  const system = [
    "You are the dedicated 3D experience director for PRIME WEBS AI.",
    "Gemini builds the website and handles the AI website chat. Your only job is to art-direct the website's scroll-driven Three.js walkthrough.",
    "Return only valid JSON with keys journey, title, text, stages.",
    "journey must be one of barber, home, clothing, gym, restaurant, automotive, trade, generic and must match the supplied business.",
    "Create exactly six stages in the visitor's language. Each stage has a concise title and a useful 1-2 sentence text describing a visible, physically plausible 3D scene action or camera move.",
    "The six beats must form one continuous scroll-scrubbed walkthrough, not six unrelated cards or a decorative object rotation. Each beat should advance the camera and reveal a new part of the environment.",
    "PROPERTY/HOME: show an exterior approach, then a clearly visible roof lift or architectural cutaway, then move through the living room, a bedroom, the kitchen, and finally out to the terrace/pool. Only describe a pool or specific rooms as real customer premises when supplied; otherwise label the scene as an illustrative concept home.",
    "AUTOMOTIVE: reveal the vehicle exterior, move around the body, open the hood, reveal engine details, then transition to a workshop/service bay and a final close-up of relevant work.",
    "BARBER: approach the storefront, enter reception, travel between barber stations, reveal chair/tools/mirrors and finish on the booking call-to-action.",
    "GYM: enter the gym, travel through strength and cardio zones, reveal equipment details and finish at the membership/contact action.",
    "CLOTHING: enter the store, reveal collections/racks, move to material/detail close-ups and a fitting area, then finish at the shop/contact action.",
    "RESTAURANT: approach and enter, reveal the dining room, move toward the kitchen or serving area, reveal a signature dish only when supplied or clearly illustrative, and finish at reservation/contact.",
    "TRADES: reveal the workshop or work site, move through tools/materials, show a representative craft/process close-up, and finish at the quote/contact action.",
    "Make all scene beats specific to the business. Do not use house/room/pool imagery for unrelated industries.",
    "Do not invent business facts, prices, staff, addresses, certifications, customer claims, or specific physical premises that were not supplied. Clearly distinguish illustrative scene concepts from verified premises.",
    "This is a scene direction and scroll-story plan, not a request to generate website HTML or change Gemini's website copy."
  ].join("\n");
  try {
    const upstream = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: ANTHROPIC_MODEL, max_tokens: 1800, system, messages: [{ role: "user", content: JSON.stringify(brief) }] }),
      signal: AbortSignal.timeout(18000)
    });
    const result = await upstream.json().catch(() => ({}));
    if (!upstream.ok) return res.status(502).json({ error: result && result.error && result.error.message || "Claude kunne ikke lave 3D-planen." });
    const raw = (result.content || []).filter(x => x.type === "text").map(x => x.text).join("\n");
    const parsed = parseJSON(raw);
    const journey = ALLOWED_JOURNEYS.has(parsed.journey) ? parsed.journey : (ALLOWED_JOURNEYS.has(brief.journey) ? brief.journey : "generic");
    const stages = (Array.isArray(parsed.stages) ? parsed.stages : []).slice(0, 6).map((stage, index) => ({
      title: String(stage && stage.title || "").trim().slice(0, 100),
      text: String(stage && stage.text || "").trim().slice(0, 260),
      index
    })).filter(stage => stage.title && stage.text);
    if (stages.length !== 6) throw new Error("Claude-planen skal indeholde præcis seks komplette scroll-stop.");
    return res.status(200).json({ plan: {
      journey,
      title: String(parsed.title || "Interactive 3D experience").trim().slice(0, 120),
      text: String(parsed.text || "").trim().slice(0, 360),
      stages
    }});
  } catch (error) {
    return res.status(502).json({ error: error.message || "Claude kunne ikke færdiggøre 3D-planen." });
  }
};
