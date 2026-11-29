# PRIME WEBS AI

**Åbn dashboardets filer**
- [PRIME WEBS AI – dashboard (HTML)](dashboard/primewebs-dashboard.html)
- [Dashboardets startfil](index.html)
- [Projektets noter](docs/PRIME-WEBS-AI-projektnoter.md)

**Repository:** https://github.com/primwebs/primewebs.ai

> Bemærk: HTML-filen på GitHub viser kildekoden. For at køre dashboardet som en hjemmeside skal projektet publiceres via en hostingtjeneste.

## AI-generator og serveropsætning (Vercel)

PrimeWebs bruger **Gemini som primær generator** og **Claude som reserve**, hvis Gemini midlertidigt fejler eller returnerer ugyldigt output. Claude er ikke en parallel standardgenerator.

Tilføj disse miljøvariabler i Vercel → Settings → Environment Variables:

- `GEMINI_API_KEY`: påkrævet primær nøgle fra Google AI Studio.
- `ANTHROPIC_API_KEY`: anbefalet reserve-nøgle fra Anthropic Console.
- `GEMINI_MODEL` (valgfri): standard er `gemini-3.8-flash`.
- `ANTHROPIC_MODEL` (valgfri): standard er `claude-sonnet-5`.
- `SUPABASE_URL` og `SUPABASE_PUBLISHABLE_KEY`: bruges til login, sessionvalidering og cloud-data.

Den nuværende kode bruger ikke `AI_PROVIDER` til at vælge udbyder. Hvis Gemini-nøglen er sat, er Gemini førstevalg; Claude bruges som fallback ved midlertidige providerfejl eller ugyldigt Gemini-output. Hvis Gemini-nøglen mangler, kan Claude generere direkte, hvis `ANTHROPIC_API_KEY` er sat. Kun hvis begge nøgler mangler, vises en konfigurationsfejl. Der er ingen lokal testgenerator eller skjult demo-fallback.

**Belastningsbeskyttelse:** AI-endpointet begrænser kald pr. IP, tillader højst to samtidige Gemini-kald pr. varm serverinstans og bruger faste timeouts for loginvalidering og modelkald. Begrænsningen er pr. serverinstans – den er ikke en global kvote på tværs af alle Vercel-instanser.

## Login og sikkerhed

Det aktive ejerlogin bruger:

- `ADMIN_CODE` i Vercel: ejerens hemmelige kode.
- `EDGE_INTERNAL_SECRET` i både Vercel og Supabase Edge Function `owner-session`: samme tilfældige, hemmelige værdi.
- `SUPABASE_URL` og `SUPABASE_PUBLISHABLE_KEY` i Vercel.
- Supabase Edge Function secrets: `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_ANON_KEY` og den samme `EDGE_INTERNAL_SECRET`.

De gamle GitHub OAuth-sessionnøgler bruges ikke længere af det aktive dashboard.

AI-endpointet kræver en gyldig Supabase access token. API-nøglerne til Gemini og Claude bliver kun læst på serveren og sendes aldrig til browseren.

PrimeWebs synkroniserer projekter og ejerens arbejdsdata med Supabase. Browserens lokale lager bruges som cache og til hurtig visning; det er ikke den eneste lagringskilde.

Læg aldrig nøgler eller adgangskoder i filer eller i en chat. Repositoryet er offentligt.

## Filer
- `index.html`, `app.js`, `styles.css`: dashboardet (den version, der er i brug)
- `api/ai.js`: serverfunktion til AI (nøglen forlader aldrig serveren)
- `dashboard/` og `primewebs-dashboard.html`: ældre kopier, bevaret som arkiv og ikke opdateret
- `website/primewebs.html`, `primewebs.html`: salgssiden
- `docs/`: projektnoter

## Login-arkitektur

Det aktive login bruger Supabase Auth via e-mailkode eller det beskyttede ejerlogin. Ejerlogin går gennem `api/auth/admin-code.js` og den source-kontrollerede Supabase Edge Function `supabase/functions/owner-session/index.ts`. Det gamle GitHub-cookie-login er fjernet fra repositoryet.

## Current technical references

- [Active AI generator contract](docs/AI-GENERATOR-CONTRACT.md)
- [Current AI builder quality audit](docs/AI-BUILDER-QUALITY-AUDIT-2026-11-26.md)
- [Supabase migration drift and recovery notes](docs/SUPABASE-MIGRATION-DRIFT-2026-11-29.md)

Older ChatGPT/Claude handovers and project notes are retained as historical context. They are not the current source of truth.

## Archived prototypes

The old local dashboard and CRM prototypes remain in the repository as reference material, but Vercel redirects their old `/dashboard/*` and `/crm/*` URLs to the active application. The default `primewebsai.vercel.app` host and `www.primewebs.site` are also configured to redirect to the canonical `https://primewebs.site`. These redirect rules become live with the next successful deployment. The prototypes are not loaded by the current PrimeWebs workspace.
