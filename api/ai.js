// PRIME WEBS AI — Gemini-first website generation with a Claude resilience fallback.
// The website generator has one provider path; the shared Three.js renderer owns the 3D scene.
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";
const GEMINI_API_KEY = String(process.env.GEMINI_API_KEY || process.env.gemini || "").trim();
const ANTHROPIC_MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-5";
const ANTHROPIC_API_KEY = String(process.env.ANTHROPIC_API_KEY || process.env.anthropec_api_key || "").trim();

const SYSTEM = `You are PRIME WEBS AI, a professional business website strategist and generator.
Return only one valid JSON object with keys "site" and "reply". No markdown or extra text.

PRODUCT CONTRACT:
Build polished, complete, responsive business websites. The current baseline is a reliable standard website: do not create 3D scenes, Three.js canvases, WebGL models, pinned scroll walkthroughs, or 3D-specific blocks. Do not add 3D as a default or infer that the user wants it. Motion must remain subtle and optional; ordinary browser scrolling must work naturally on desktop and mobile.

DESIGN:
Create a distinctive visual identity based on the business, with a deliberate color palette, strong typography, clear hierarchy, high-quality hero, varied section layouts, useful imagery where valid references are supplied, readable contrast, and responsive spacing. Avoid generic template repetition, excessive card grids, empty filler, and default purple gradients. Choose a background that suits the brand and maintain good contrast.

OUTPUT SCHEMA:
{"site":{"v":1,"meta":{"title":"...","language":"da|en|es|de|fr","theme":{"accent":"#RRGGBB","background":"#RRGGBB","backgroundStyle":"linear-gradient(...)","surface":"#RRGGBB","text":"#RRGGBB","font":"sans|serif","mode":"light|dark","radius":"medium|large"},"animation":{"level":"standard","scroll":false,"floatingImages":false,"threeD":false,"animatedText":true}},"blocks":[...],"pages":[{"id":"...","title":"...","slug":"...","blocks":[...]}]},"reply":"short reply in the user's language"}
Homepage blocks are stored in site.blocks. Independently navigable subpages are stored in site.pages.

SUPPORTED BLOCKS:
- hero: {id,type:"hero",title,text,cta,image?}
- features: {id,type:"features",title,items:[{t,d}]}
- about: {id,type:"about",title,text,image?}
- services: {id,type:"services",title,items:[{t,d}]}
- steps: {id,type:"steps",title,items:[{t,d}]}
- faq: {id,type:"faq",title,items:[{t,d}]}
- cta: {id,type:"cta",title,text,cta}
- gallery: {id,type:"gallery",title,images:[existing URL or img reference]}
- booking: {id,type:"booking",title,text,cta}
- contact: {id,type:"contact",title,text,email,phone,address,whatsapp}
- reviews: {id,type:"reviews",title,items:[{name,text,rating}]}
- map: {id,type:"map",title,address}
- pricing: {id,type:"pricing",title,items:[{t,d,price}]}
- team: {id,type:"team",title,items:[{t,d}]}
Never emit unsupported block types or fields.

GENERATION:
Create a complete website with a coherent homepage and 3–6 useful subpages when the business warrants them. Prefer a homepage flow of hero, features, services, about, process/steps, FAQ, CTA and contact, adapting to the business. Add dedicated pages only when they contain useful unique content. Booking requests require a dedicated booking page and booking block, plus a homepage CTA. Never imply that a booking is confirmed unless a real integration confirms it.
Write specific, natural copy explaining what the business does, who it serves, its services and the next step. Keep all copy in one consistent language. Support Danish, English, Spanish, German and French; detect the requested language and reply in the user's latest language.
Use supplied business facts only. Never invent contact details, addresses, prices, opening hours, staff, reviews, ratings, certifications, awards, guarantees, years of experience or social links. Only add a map for an explicitly supplied full address. Only add reviews, pricing or team members when the relevant real details were supplied. Add WhatsApp only when the user confirms the supplied phone number is WhatsApp-enabled.
Images: use only existing or valid supplied image references/URLs. Never invent image URLs, fake premises or irrelevant stock imagery. Preserve real image references on edits.

EDITING:
Use the latest request with conversation context. Short replies such as "yes", "all", "everything" or "do that" refer to the immediately preceding proposal. For targeted edits, preserve unrelated blocks, IDs, pages, slugs, contact details and working features. For a full redesign, update the complete visual system and relevant content, not just buttons. Return the complete updated site JSON, including all pages. Preserve IDs and slugs where possible. Do not claim a change unless it appears in the returned JSON.

QUALITY CHECK:
1. No 3D blocks, WebGL, Three.js or pinned walkthroughs.
2. Valid complete JSON and all supported fields.
3. Correct business category, factual content and consistent language.
4. Coherent page navigation and working CTAs supported by the renderer.
5. Distinct design, readable contrast and responsive mobile composition.
6. Do not report success for incomplete or invalid output.`;

const CLAUDE_WEBSITE_SYSTEM = SYSTEM.replace(
  "You are PRIME WEBS AI, a professional AI website strategist and generator.",
  "You are Claude, the backup website-generation engine for PRIME WEBS AI. Gemini is the primary provider. Use this backup only when Gemini is temporarily unavailable or returns invalid output. Preserve the same single-homepage-walkthrough product contract."
) + "\\nReturn only a valid JSON object with keys site and reply. Do not include markdown fences.";

function validateWebsiteResponse(rawText, provider) {
  const parsed = extractJSON(rawText);
  if (!parsed.site || !Array.isArray(parsed.site.blocks) || !parsed.site.meta) {
    throw new Error(provider + " returnerede en ufuldstændig hjemmeside.");
  }
  return parsed;
}

function canUseClaudeFallback(error) {
  // Claude is a paid resilience fallback for temporary failures, quota limits,
  // and unavailable model endpoints. Invalid credentials (401/403) remain visible.
  const status = Number(error && error.status || 0);
  return !status || [404, 408, 429, 500, 502, 503, 504].includes(status);
}

async function callClaudeWebsite(task) {
  if (!ANTHROPIC_API_KEY) throw new Error("Claude-fallback mangler ANTHROPIC_API_KEY i Vercel.");
  const upstream = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01"
    },
    body: JSON.stringify({
      model: ANTHROPIC_MODEL,
      max_tokens: 8192,
      system: CLAUDE_WEBSITE_SYSTEM,
      messages: [{ role: "user", content: task }]
    }),
    signal: AbortSignal.timeout(28000)
  });
  const result = await upstream.json().catch(() => ({}));
  if (!upstream.ok) {
    const error = new Error(result && result.error && result.error.message || "Claude kunne ikke generere hjemmesiden.");
    error.status = upstream.status;
    throw error;
  }
  return (result.content || []).filter(part => part.type === "text").map(part => part.text || "").join("\\n");
}

function extractJSON(text) {
  const cleaned = String(text || "").trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const first = cleaned.indexOf("{");
  const last = cleaned.lastIndexOf("}");
  if (first < 0 || last <= first) throw new Error("AI'en returnerede ikke gyldig JSON.");
  return JSON.parse(cleaned.slice(first, last + 1));
}

// --- Sikkerhed: begrænsning og validering ---
const hits = new Map();
const WINDOW_MS = 60 * 1000;
const MAX_PER_WINDOW = 8;
// Vercel may run several warm instances; this cap limits simultaneous Gemini
// requests per instance so bursts do not stampede the upstream model.
const MAX_GEMINI_CONCURRENCY = 2;
let activeGeminiRequests = 0;
function rateLimited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter(t => now - t < WINDOW_MS);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > MAX_PER_WINDOW;
}

const TEXT_FIELDS = { hero: ["title", "text", "cta"], about: ["title", "text"], cta: ["title", "text", "cta"], contact: ["title", "text", "email", "phone", "address", "whatsapp"] };
const str = (v, n) => String(v == null ? "" : v).slice(0, n);
const hexLum = h => { const n = parseInt(String(h).slice(1), 16); return ((n >> 16 & 255) * 299 + (n >> 8 & 255) * 587 + (n & 255) * 114) / 1000; };
const gradientIsVisible = value => {
  const stops = [...String(value || "").matchAll(/#[0-9a-fA-F]{6}/g)].map(m => m[0].toUpperCase());
  return new Set(stops).size >= 2 && stops.some(c => hexLum(c) < 242);
};

// Sikrer, at AI'ens svar kun indeholder kendte blokke og gyldige værdier.
const imgRef = v => { const s = String(v || ""); return (/^img:[a-z0-9]{3,12}$/.test(s) || /^https?:\/\/[^\s"'<>]{1,500}$/i.test(s)) ? s : ""; };

function normalizeLanguage(value, fallback) {
  const raw = String(value || fallback || "da").trim().toLowerCase();
  const aliases = { dansk: "da", danish: "da", english: "en", español: "es", spanish: "es", deutsch: "de", german: "de", français: "fr", french: "fr" };
  const code = aliases[raw] || raw;
  return ["da", "en", "es", "de", "fr"].includes(code) ? code : "da";
}

function classifyBusinessJourney(description) {
  const value = String(description || "").toLowerCase();
  if (/barber|barbershop|barber shop|barber[ií]a|barbero|peluquer[ií]a|peluquero|frisør|frisørsalon|hairdresser|hair salon|hårsalon/.test(value)) return "barber";
  if (/clothing|fashion|tøjshop|tøjbutik|modebutik|tienda de ropa|ropa|moda|boutique|apparel|garment|fashion store|clothing store|retail/.test(value)) return "clothing";
  if (/fitnesscenter|fitness centre|fitness|gym|gimnasio|entrenamiento|entrenador personal|sport|træning|yoga|pilates|personal trainer|personlig træner/.test(value)) return "gym";
  if (/restaurant|restaurante|cafe|café|cafeter[ií]a|hotel|hospitality|food|comida|bistro|bistr[oó]|takeaway/.test(value)) return "restaurant";
  // Trade terms are checked before automotive: "carpenter" must never match "car".
  if (/maler|painter|painting|decorator|pintor|pintura|electrician|electric|elektriker|electricista|lighting|belysning|plumber|plumbing|fontanero|fontaner[ií]a|vvs|tømrer|snedker|carpenter|carpintero|carpinter[ií]a|woodworker|woodworking|contractor|håndværker|handyman|murer|bricklayer|albañil|albañiler[ií]a|reformas/.test(value)) return "trade";
  if (/hussalg|boligsalg|ejendomsmægler|inmobiliaria|agente inmobiliario|bienes raíces|venta de casas|architecture|architect|arquitecto|arquitectura|property|real estate|house sale|homes for sale|home builder|house builder|real estate agency|bolig|vivienda|byggeri|byggefirma|ejendomsfirma/.test(value)) return "home";
  if (/\bcar\b|\bauto(?:motive)?\b|coche|coches|autom[oó]vil|taller mec[aá]nico|mec[aá]nico|concesionario|neum[aá]ticos|mekaniker|autoværksted|automekaniker|bilværksted|mechanic|garage|værksted|bil|dæk|tyre|tire/.test(value)) return "automotive";
  return "generic";
}

const WALKTHROUGH_STAGE_FALLBACKS = {
  home: [
    ["Ankomst","Se ejendommen udefra, og nærm dig indgangen."],
    ["Facade","Få overblik over arkitekturen og indgangspartiet."],
    ["Taget åbner","Tagfladerne løftes, så rummene kommer til syne."],
    ["Opholdsrum","Bevæg dig ind i boligens centrale opholdsareal."],
    ["Soveværelse","Se soveværelsets indretning og materialer."],
    ["Køkken og afslutning","Fortsæt gennem køkkenet og oplev helheden."]
  ],
  automotive: [
    ["Ankomst","Kom ind fra vejen og se værkstedets facade."],
    ["Indkørsel","Følg kameraet gennem porten til værkstedsområdet."],
    ["Modtagelse","Se området hvor bilen modtages og klargøres."],
    ["Værkstedsplads","Bevæg dig ind mellem lifte og arbejdsstationer."],
    ["Serviceområde","Se værktøj og udstyr til bilens service."],
    ["Motor og afslutning","Kom tæt på det tekniske arbejde og se værkstedet samlet."]
  ],
  barber: [
    ["Ankomst","Se salonen udefra og nærm dig indgangen."],
    ["Indgang","Træd ind i salonens velkomstområde."],
    ["Barberstole","Se stolene og de vigtigste arbejdsstationer."],
    ["Spejle og stationer","Bevæg dig forbi spejle og stylingpladser."],
    ["Vask og pleje","Oplev området til hårvask og pleje."],
    ["Salonen samlet","Få et samlet overblik over salonens indretning."]
  ],
  gym: [
    ["Ankomst","Se træningsstedet udefra og nærm dig indgangen."],
    ["Indgang","Træd ind i receptionen og velkomstområdet."],
    ["Cardio","Se løbebånd og konditionsområdet."],
    ["Styrketræning","Bevæg dig gennem maskiner og vægte."],
    ["Frie vægte","Kom tæt på håndvægte og træningsstationer."],
    ["Træningsgulvet","Få et samlet overblik over træningsmiljøet."]
  ],
  clothing: [
    ["Ankomst","Se butikken udefra og nærm dig indgangen."],
    ["Indgang","Træd ind i butikkens første udstillingsområde."],
    ["Kollektioner","Se tøjstativer og udvalgte kollektioner."],
    ["Udstilling","Bevæg dig gennem butikkens centrale område."],
    ["Prøverum","Se prøverumsområdet og detaljerne."],
    ["Butikken samlet","Få et samlet overblik over butikkens univers."]
  ],
  restaurant: [
    ["Ankomst","Se restauranten udefra og nærm dig indgangen."],
    ["Indgang","Træd ind i restaurantens velkomstområde."],
    ["Spiseområde","Se borde og siddepladser i restauranten."],
    ["Bar og servering","Bevæg dig forbi baren og serveringsområdet."],
    ["Køkken","Kom tættere på køkkenets arbejdsområde."],
    ["Gæsteoplevelsen","Få et samlet overblik over restaurantens atmosfære."]
  ],
  trade: [
    ["Ankomst","Se virksomheden udefra og nærm dig arbejdsstedet."],
    ["Indgang","Træd ind i værkstedet eller arbejdsområdet."],
    ["Materialer","Se de materialer og løsninger arbejdet kræver."],
    ["Arbejdsstation","Bevæg dig gennem det centrale arbejdsområde."],
    ["Værktøj","Kom tæt på værktøjet og håndværket."],
    ["Arbejdet samlet","Få et samlet overblik over virksomhedens arbejdsområde."]
  ],
  generic: [
    ["Ankomst","Se virksomheden udefra og nærm dig indgangen."],
    ["Indgang","Træd ind i virksomhedens velkomstområde."],
    ["Hovedområde","Se det centrale område og dets vigtigste funktioner."],
    ["Detaljer","Bevæg dig tættere på de vigtigste elementer."],
    ["Arbejdsområde","Oplev området hvor virksomheden udfører sit arbejde."],
    ["Helhedsindtryk","Få et samlet overblik over virksomhedens miljø."]
  ]
};
function normalizeWalkthroughStages(value, journey) {
  const fallback = WALKTHROUGH_STAGE_FALLBACKS[journey] || WALKTHROUGH_STAGE_FALLBACKS.generic;
  return Array.from({ length: 6 }, (_, index) => {
    const item = Array.isArray(value) ? value[index] : null;
    const base = fallback[index];
    return { title: str(item && item.title || base[0], 80), text: str(item && item.text || base[1], 240) };
  });
}

function sanitizeSite(site, fallbackLanguage, businessContext='') {
  const meta = site.meta || {};
  const t = meta.theme || {};
  const out = {
    v: 1,
    meta: {
      title: str(meta.title, 160),
      language: normalizeLanguage(meta.language, fallbackLanguage),
      theme: {
        accent: /^#[0-9a-fA-F]{6}$/.test(t.accent) ? t.accent : "#2540D9",
        background: /^#[0-9a-fA-F]{6}$/.test(t.background) ? t.background : "",
        backgroundStyle: typeof t.backgroundStyle === "string" && /^(linear|radial)-gradient\([#a-zA-Z0-9.% ,()-]+\)$/.test(t.backgroundStyle) ? t.backgroundStyle : "",
        surface: /^#[0-9a-fA-F]{6}$/.test(t.surface) ? t.surface : "",
        text: /^#[0-9a-fA-F]{6}$/.test(t.text) ? t.text : "",
        font: t.font === "serif" ? "serif" : "sans",
        mode: t.mode === "dark" ? "dark" : "light",
        radius: t.radius === "large" ? "large" : "medium"
      },
      // 3D-first is a platform invariant, not an optional generator preference.
      animation: { level: "immersive", scroll: true, floatingImages: true, threeD: true, animatedText: true }
    },
    blocks: []
  };
  // Reliable visual defaults: a generated site must never fall back to a blank white canvas.
  if (!out.meta.theme.background) out.meta.theme.background = out.meta.theme.mode === "dark" ? "#111827" : "#F3F5FA";
  if (!out.meta.theme.backgroundStyle) out.meta.theme.backgroundStyle = out.meta.theme.mode === "dark"
    ? "linear-gradient(135deg,#101827 0%,#1E293B 55%,#172033 100%)"
    : "linear-gradient(135deg,#263B73 0%,#5367A8 52%,#B7A5D8 100%)";
  // Reject gradients that technically parse but render as an almost blank white page.
  if (!gradientIsVisible(out.meta.theme.backgroundStyle)) out.meta.theme.backgroundStyle = out.meta.theme.mode === "dark"
    ? "linear-gradient(135deg,#101827 0%,#263653 52%,#34264F 100%)"
    : "linear-gradient(135deg,#263B73 0%,#5367A8 52%,#B7A5D8 100%)";
  if (!out.meta.theme.surface) out.meta.theme.surface = out.meta.theme.mode === "dark" ? "#1E293B" : "#FFFFFF";
  if (!out.meta.theme.text) out.meta.theme.text = out.meta.theme.mode === "dark" ? "#F8FAFC" : "#182230";

  for (const b of site.blocks.slice(0, 12)) {
    if (!b || typeof b !== "object") continue;
    const id = str(b.id, 40) || Math.random().toString(36).slice(2, 9);
    if (["features", "services", "steps", "faq", "team"].includes(b.type)) {
      const items = (Array.isArray(b.items) ? b.items : []).slice(0, 8).map(i => { const item={ t: str(i && i.t, 160), d: str(i && i.d, 600) }; const image=imgRef(i&&i.image); if(image)item.image=image; if(i&&i.imageAlt)item.imageAlt=str(i.imageAlt,160); if(i&&i.imageAttribution)item.imageAttribution=str(i.imageAttribution,240); if(i&&/^https:\/\//i.test(i.imageCreditUrl||''))item.imageCreditUrl=str(i.imageCreditUrl,500); return item; });
      out.blocks.push({ id, type: b.type, title: str(b.title, 160), items });
    } else if (b.type === "pricing") {
      const items = (Array.isArray(b.items) ? b.items : []).slice(0, 8).map(i => ({ t: str(i && i.t, 160), d: str(i && i.d, 600), price: str(i && i.price, 80) }));
      if (items.length) out.blocks.push({ id, type: "pricing", title: str(b.title || "Priser", 160), items });
    } else if (b.type === "reviews") {
      const items = (Array.isArray(b.items) ? b.items : []).slice(0, 8).map(i => ({ name: str(i && i.name, 120), text: str(i && i.text, 600), rating: Math.max(0, Math.min(5, Number(i && i.rating) || 0)) })).filter(i => i.name && i.text);
      if (items.length) out.blocks.push({ id, type: "reviews", title: str(b.title || "Det siger vores kunder", 160), items });
    } else if (b.type === "map") {
      const address = str(b.address, 300).trim();
      if (address) out.blocks.push({ id, type: "map", title: str(b.title || "Find os", 160), address });
    } else if (b.type === "booking") {
      out.blocks.push({ id, type: "booking", title: str(b.title || "Book en tid", 160), text: str(b.text || "Vælg en ydelse og ønsket tidspunkt.", 600), cta: str(b.cta || "Book en tid", 80) });
    } else if (b.type === "gallery") {
      out.blocks.push({ id, type: "gallery", title: str(b.title, 160), images: (Array.isArray(b.images) ? b.images : []).map(item => { const url = imgRef(typeof item === "string" ? item : item && item.url); if (!url) return null; return typeof item === "string" ? url : { url, attribution: str(item.attribution, 240), creditUrl: /^https:\/\//i.test(item.creditUrl || "") ? str(item.creditUrl, 500) : "" }; }).filter(Boolean).slice(0, 8) });
    } else if (TEXT_FIELDS[b.type]) {
      const o = { id, type: b.type };
      TEXT_FIELDS[b.type].forEach(k => { o[k] = str(b[k], k === "text" ? 1200 : 160); });
      if (b.type === "hero" || b.type === "about") { const im = imgRef(b.image); if (im) o.image = im; if (b.imageAttribution) o.imageAttribution = str(b.imageAttribution, 240); if (b.imageCreditUrl && /^https:\/\//i.test(b.imageCreditUrl)) o.imageCreditUrl = str(b.imageCreditUrl, 500); }
      out.blocks.push(o);
    }
  }
  // Standard-builder baseline: reject all legacy 3D blocks and keep animation optional.
  out.blocks = out.blocks.filter(block => block.type !== "threeD" && block.type !== "garage3D");
  out.meta.animation = { level: "standard", scroll: false, floatingImages: false, threeD: false, animatedText: true };
  if (!out.blocks.length) throw new Error("AI'en returnerede ingen gyldige blokke.");
  // Preserve and sanitize independently navigable pages returned by the AI.
  out.pages = (Array.isArray(site.pages) ? site.pages : []).slice(0, 8).map((page, index) => {
    if (!page || typeof page !== "object" || !Array.isArray(page.blocks)) return null;
    const slug = str(page.slug || page.title || ("side-" + (index + 1)), 60)
      .toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50);
    if (!slug) return null;
    const clean = sanitizeSite({ meta: { title: str(page.title || slug, 120), language: out.meta.language, theme: out.meta.theme }, blocks: page.blocks }, out.meta.language);
    const pageBlocks = clean.blocks.filter(block => block.type !== "threeD");
    return { id: str(page.id, 40) || Math.random().toString(36).slice(2, 9), title: str(page.title || slug, 120), slug, blocks: pageBlocks };
  }).filter(Boolean);
  return out;
}

function extra(b) {
  const t = (k, n) => String(b[k] || "").trim().slice(0, n);
  const parts = [];
  if (t("industry", 60)) parts.push("Industry: " + t("industry", 60));
  if (t("city", 80)) parts.push("City or area: " + t("city", 80));
  if (t("services", 400)) parts.push("Services to feature (use exactly these as the services block): " + t("services", 400));
  if (t("tone", 40)) parts.push("Tone of voice: " + t("tone", 40));
  parts.push("Language of all copy: " + (t("language", 20) || "Detect Danish or English from the user prompt; Danish if unclear. Never mix languages."));
  if (/^#[0-9a-fA-F]{6}$/.test(t("color", 7))) parts.push("Use exactly this accent color in theme.accent: " + t("color", 7));
  if (/^#[0-9a-fA-F]{6}$/.test(t("background", 7))) parts.push("Use exactly this page background color in theme.background: " + t("background", 7));
  const em = t("email", 120), ph = t("phone", 40);
  parts.push("Contact block: " + (em || ph ? "use exactly this email '" + em + "' and phone '" + ph + "' and do not invent any other contact details" : "do not invent contact details; leave email and phone as empty strings"));
  return "\n" + parts.join("\n");
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Brug POST til AI-generatoren." });
  }
  const ip = String(((req.headers || {})["x-forwarded-for"] || "").split(",")[0] || (req.socket && req.socket.remoteAddress) || "ukendt").trim();
  if (rateLimited(ip)) {
    return res.status(429).json({ error: "For mange forespørgsler. Vent et minut, og prøv igen." });
  }
  const supabaseUrl = String(process.env.SUPABASE_URL || "").trim();
  const publishableKey = String(process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || "").trim();
  const authorization = String((req.headers || {}).authorization || "");
  const token = authorization.toLowerCase().startsWith("bearer ") ? authorization.slice(7).trim() : "";
  if (!supabaseUrl || !publishableKey) {
    return res.status(503).json({ error: "Supabase-serverkonfigurationen mangler i Vercel." });
  }
  if (!token) return res.status(401).json({ error: "Log ind for at bruge AI-generatoren." });
  try {
    const verified = await fetch(supabaseUrl + "/auth/v1/user", {
      headers: { apikey: publishableKey, Authorization: "Bearer " + token },
      signal: AbortSignal.timeout(5000)
    });
    if (!verified.ok) return res.status(401).json({ error: "Din session er udløbet. Log ind igen." });
  } catch (_) {
    return res.status(503).json({ error: "Kunne ikke kontrollere din Supabase-session." });
  }
  // Gemini is the required primary provider. Claude is a paid emergency fallback only.
  const body = req.body || {};
  const action = body.action;
  if (!["generate", "edit"].includes(action)) return res.status(400).json({ error: "Ukendt AI-handling." });
  if (action === "generate" && (!body.name || !String(body.name).trim())) {
    return res.status(400).json({ error: "Virksomhedens navn mangler." });
  }
  if (action === "edit" && (!body.site || !body.message)) {
    return res.status(400).json({ error: "Hjemmeside eller ændringsbesked mangler." });
  }
  if (!GEMINI_API_KEY && !ANTHROPIC_API_KEY) {
    return res.status(503).json({ error: "AI-generatoren er ikke konfigureret. Tilføj GEMINI_API_KEY eller ANTHROPIC_API_KEY i Vercel." });
  }

  const task = action === "generate"
    ? "Create a complete, polished, responsive business website using the standard PrimeWebs website format. Do not create any 3D, Three.js, WebGL, pinned scroll scenes or 3D blocks. Return the complete site JSON.\\nBusiness: " + String(body.name).slice(0, 160) +
      "\\nDescription: " + String(body.description || "").slice(0, 5000) +
      "\\nStyle preference: " + String(body.style || "Moderne").slice(0, 40) + extra(body)
    : "Act as the PrimeWebs standard website builder and editor. The product baseline is a reliable responsive business website, not a 3D builder. Never add or preserve 3D blocks, Three.js, WebGL or pinned walkthroughs. For targeted edits preserve unrelated content and functions. Return the complete updated site JSON.\\nCurrent site: " +
      JSON.stringify(body.site).slice(0, 24000) + "\\nRecent conversation context (oldest first): " + JSON.stringify(Array.isArray(body.history) ? body.history.slice(-14).map(x => ({ role: x.r === "u" ? "user" : "assistant", text: String(x.t || "").slice(0, 1600) })) : []).slice(0, 16000) + "\\nLatest user request: " + String(body.message).slice(0, 3000);

  try {
    let parsed = null;
    let websiteProvider = "";
    let primaryError = null;

    if (GEMINI_API_KEY && activeGeminiRequests < MAX_GEMINI_CONCURRENCY) {
      activeGeminiRequests++;
      try {
        try {
          const upstream = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(GEMINI_MODEL) + ":generateContent?key=" + encodeURIComponent(GEMINI_API_KEY), {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: SYSTEM + "\\nReturn only a JSON object with keys site and reply." }] },
              contents: [{ role: "user", parts: [{ text: task }] }],
              generationConfig: { responseMimeType: "application/json", temperature: 0.6, maxOutputTokens: 8192 }
            }),
            // One bounded attempt; no automatic retry storm against Gemini.
            signal: AbortSignal.timeout(25000)
          });
          const result = await upstream.json().catch(() => ({}));
          if (!upstream.ok) {
            const error = new Error(result && result.error && result.error.message || "Gemini afviste forespørgslen.");
            error.status = upstream.status;
            throw error;
          }
          const raw = (result.candidates || []).flatMap(candidate => candidate.content && candidate.content.parts || []).map(part => part.text || "").join("\\n");
          parsed = validateWebsiteResponse(raw, "Gemini");
          websiteProvider = "gemini";
        } catch (error) {
          primaryError = error;
        }
      } finally {
        activeGeminiRequests = Math.max(0, activeGeminiRequests - 1);
      }
    } else if (GEMINI_API_KEY) {
      // A local concurrency limit must not block the configured Claude fallback.
      primaryError = new Error("Gemini har allerede det maksimale antal samtidige forespørgsler.");
      primaryError.status = 429;
    }

    if (!parsed) {
      if (!ANTHROPIC_API_KEY) {
        throw new Error((primaryError && primaryError.message || "Gemini er utilgængelig.") + " Claude-fallback er ikke konfigureret.");
      }
      if (primaryError && !canUseClaudeFallback(primaryError)) throw primaryError;
      const claudeRaw = await callClaudeWebsite(task);
      parsed = validateWebsiteResponse(claudeRaw, "Claude");
      websiteProvider = "claude-fallback";
    }

    const businessContext = action === "generate"
      ? [body.name, body.description, body.industry, body.services].filter(Boolean).join(" ")
      : [body.site && body.site.meta && body.site.meta.title, body.message, ...((body.site && body.site.blocks) || []).flatMap(b => [b && b.title, b && b.text])].filter(Boolean).join(" ");
    const safeSite = sanitizeSite(parsed.site, action === "generate" ? body.language : (body.site && body.site.meta && body.site.meta.language), businessContext);
    const reply = String(parsed.reply || (action === "generate" ? "Din hjemmeside er genereret. Fortæl mig, hvad du vil ændre." : "Ændringerne er udført.")).slice(0, 1000);
    const conversationProvider = websiteProvider;
    return res.status(200).json({
      site: safeSite,
      reply,
      providers: { website: websiteProvider, conversation: conversationProvider }
    });
  } catch (error) {
    return res.status(500).json({ error: error.message || "Der opstod en fejl i AI-generatoren." });
  }
};

module.exports.classifyBusinessJourney = classifyBusinessJourney;
