# GoHoliday — partner integration readiness

## Current state

The public site is a static, responsive travel-search experience. It captures flight, accommodation and combined-trip criteria and hands them to `search.html`. Flight searches open Aviasales through a Travelpayouts partner link, where the traveller sees live prices and books. The site itself does not display live prices, reserve rooms or issue tickets.

Do not connect a provider until the partner account, enabled products, API/widget permissions, authentication method, attribution rules and production terms have been confirmed.

## Foundations added before partner credentials

- A server-side `POST /api/travel/search` boundary; partner credentials must never be exposed to browser JavaScript.
- A shared request validator for search type, origin/destination, IATA codes, dates, traveller counts, rooms and cabin class.
- A normalized internal search object so the front-end does not need to depend on one partner's raw API response.
- A deliberate `503 TRAVEL_PROVIDER_NOT_CONNECTED` response until an approved provider adapter is implemented. No mock prices or invented availability are returned.

## Supabase guest persistence — implemented

- The public site sends each submitted search to same-origin `POST /api/travel/guest` before navigating to the search summary.
- Vercel validates the site origin, limits request size, creates an opaque random guest token and stores it in a Secure, HttpOnly, SameSite=Lax cookie.
- The token itself is never stored in the database. The Supabase Edge Function hashes it and uses the hash to associate a guest profile and search history.
- The Edge Function uses Supabase's server-side service-role environment internally and writes through `public.travel_guest_write`, a fixed-search-path `SECURITY DEFINER` RPC executable only by `service_role`. The `travel_private` schema is not exposed to the Data API, and `anon`/`authenticated` have no schema usage or RPC execute privileges. No service-role key is sent to the browser or added to Vercel. Vercel-to-Supabase calls are additionally authenticated with the existing shared `EDGE_INTERNAL_SECRET`; the secret is never returned to the browser.
- IP-based abuse counters store only a SHA-256 hash of the request IP. The private tables remain inaccessible to `anon` and `authenticated`.
- Search history includes route, dates, traveller/room counts, cabin and direct-flight preference. It expires after 180 days.
- A server action for optional contact-profile updates is prepared, but no personal-details form is shown until the user-facing privacy/consent flow is added.
- Passport, identity-document and payment-card details are not collected or stored.

The guest persistence route requires `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` (or the existing anon-key fallback) in Vercel. The existing production and preview configuration has these public values. The service-role key stays inside the Supabase Edge Function runtime.


## Provider integration checklist

1. Confirm the Travelpayouts account and the exact approved products: flights, hotels, widgets, search forms or API access.
2. Read the current product-specific API documentation and terms. Do not assume one API key grants access to every product.
3. Add only the required server-side credentials to Vercel Environment Variables (Production, Preview and Development as appropriate). Never put secrets in source control or client-side code.
4. Implement a provider adapter behind `api/travel/search.js`; map provider responses to a stable internal result schema.
5. Preserve source currency, timestamps, fare/room conditions, cancellation rules, baggage and taxes where supplied. Label estimates and cached results accurately.
6. Apply provider rate limits, timeouts, caching rules, attribution parameters and required disclosures.
7. Make booking links server-generated from verified provider responses. Do not collect card details or claim a booking is confirmed when checkout occurs on a partner site.
8. Add automated tests with provider fixtures, then perform live smoke tests using the approved account.
9. Verify affiliate click attribution end-to-end before launch.

## Gemini decision

Gemini is not required for search inventory. It cannot be treated as a source of live fares, availability or booking confirmation. It can later power optional destination inspiration and trip-planning assistance, using its own server-side endpoint and the existing Vercel secret if the account owner confirms that feature. It must not block or replace provider search.

## Launch blockers still requiring product decisions

- Confirm which Travelpayouts products are actually approved for the account.
- Confirm the commercial/legal business identity and contact details for the privacy, cookie, affiliate-disclosure and terms pages.
- Decide whether GoHoliday only redirects users to partner checkout (the current planned model) or intends to support a different booking model.
- Complete keyboard/accessibility, mobile, error-state and end-to-end attribution tests.

## Safety and rollback

Work on a feature branch and merge through a pull request after checks pass. Keep the existing homepage, Supabase configuration/migrations, Vercel settings and environment variables unchanged. Do not add credentials to this repository. Do not enable live search until the provider adapter is verified against the approved partner documentation.
