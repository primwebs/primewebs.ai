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

Den nuværende kode bruger ikke `AI_PROVIDER` til at vælge udbyder. Gemini er altid førstevalg; Claude bruges kun som fallback ved midlertidige providerfejl eller ugyldigt Gemini-output. Der er ingen lokal testgenerator eller skjult demo-fallback. Hvis Gemini-nøglen mangler, vises en konfigurationsfejl i stedet for en falsk hjemmeside.

**Belastningsbeskyttelse:** AI-endpointet begrænser kald pr. IP, tillader højst to samtidige Gemini-kald pr. varm serverinstans og bruger faste timeouts for loginvalidering og modelkald. Begrænsningen er pr. serverinstans – den er ikke en global kvote på tværs af alle Vercel-instanser.

## Login og sikkerhed

Det private ejerlogin bruger disse Vercel-variabler:

- `ADMIN_CODE`: din hemmelige ejerkode.
- `SESSION_SECRET`: tilfældig hemmelig tekst på mindst 32 tegn.
- `EDGE_INTERNAL_SECRET`: intern nøgle mellem Vercel og Supabase owner-session-funktionen.

AI-endpointet kræver en gyldig Supabase access token. API-nøglerne til Gemini og Claude bliver kun læst på serveren og sendes aldrig til browseren.

PrimeWebs synkroniserer projekter og ejerens arbejdsdata med Supabase. Browserens lokale lager bruges som cache og til hurtig visning; det er ikke den eneste lagringskilde.

Læg aldrig nøgler eller adgangskoder i filer eller i en chat. Repositoryet er offentligt.

## Filer
- `index.html`, `app.js`, `styles.css`: dashboardet (den version, der er i brug)
- `api/ai.js`: serverfunktion til AI (nøglen forlader aldrig serveren)
- `dashboard/` og `primewebs-dashboard.html`: ældre kopier, bevaret som arkiv og ikke opdateret
- `website/primewebs.html`, `primewebs.html`: salgssiden
- `docs/`: projektnoter

## Privat admin-login med kode
Dashboardet kan låses med en personlig admin-kode. Tilføj disse miljøvariabler i Vercel → Settings → Environment Variables:
- `ADMIN_CODE`: din nye, hemmelige admin-kode (brug ikke en kode, der allerede er delt i chat eller andre steder).
- `SESSION_SECRET`: en tilfældig hemmelig tekst på mindst 32 tegn.
Deploy igen. Login-siden viser derefter feltet **Admin code**. En korrekt kode opretter en sikker, httpOnly-sessioncookie i 7 dage. AI-endpointet kræver også denne session.

## Login med GitHub (alternativ)
Du kan også aktivere GitHub OAuth med én godkendt e-mail:

1. GitHub → Settings → Developer settings → OAuth Apps → New OAuth App. Homepage URL: din Vercel-adresse. Callback URL: `<din Vercel-adresse>/api/auth/callback`. Kopiér Client ID, og opret en Client secret.
2. Vercel → Settings → Environment Variables, tilføj `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `SESSION_SECRET` (en tilfældig tekst på mindst 32 tegn), `ALLOWED_EMAIL` (den e-mail, der må logge ind, og som er bekræftet på din GitHub-konto) og helst `PUBLIC_URL`. Deploy igen.
3. Når alle fire er sat, kræver både dashboardet og AI-generatoren login. Kun en GitHub-konto med den bekræftede e-mail slipper ind.
4. Kommer du til at låse dig ude: slet en af variablerne i Vercel, og deploy igen. Så er login slået fra.

E-mailen ligger kun i Vercel og står ikke i koden. Koden i dette repository er offentlig, så login beskytter brugen af siden og AI-generatoren, ikke selve kildekoden.
