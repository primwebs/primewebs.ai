# PrimeWebs Travel — product rebuild

## Product
Rebuild the existing site as a travel discovery and affiliate platform inspired by major travel comparison sites. The product covers flights, accommodation and combined trips across international destinations.

## Search journeys
- Flights: origin, destination, departure/return dates, traveller count and optional direct-flight preference.
- Stays: destination, check-in/check-out and guest count.
- Flight + stay: a combined trip discovery flow.
- Destination cards prefill the search destination.
- Search handoff preserves the user's criteria without pretending live inventory is available.

## User booking model
Users discover and compare options on PrimeWebs, then complete reservations and payments on the relevant travel partner website. PrimeWebs earns commission only where a partner attributes a qualifying booking.

## Infrastructure to preserve
- Vercel hosting and configuration
- Supabase authentication, persistence code and existing data
- Existing Vercel environment variables and credentials, including Gemini and Claude
- Repository history and rollback path

Do not expose, rotate, overwrite or delete secrets. Do not delete Supabase tables, migrations, auth configuration or Vercel environment variables as part of this redesign.

## Generator retirement
The old 3D business website generator has been removed from the active UI. The former `/api/ai` endpoint and GLB model endpoint `/api/models` now return HTTP 410. Legacy dashboard entry pages redirect to the travel homepage. Gemini and Claude credentials remain untouched in Vercel and are reserved for a future travel-planning assistant.

## Supabase data model and guest persistence

Supabase is the system of record for PrimeWebs Travel customer and platform metadata.

- Guest customer profiles are keyed by a random browser session token. Only a SHA-256 hash of that token is stored.
- Search history is written server-side to the private `travel_private.searches` table.
- Optional customer contact details are stored in `customer_profiles` only after a dedicated user-facing form and privacy notice are implemented.
- `traveler_profiles` stores traveller names and traveller categories only; no passport or payment information.
- `partner_clickouts` stores affiliate click attribution.
- `booking_records` stores partner booking references/status only; a redirect is never treated as a confirmed booking.
- Private tables deny direct `anon` and `authenticated` access. Vercel routes call a Supabase Edge Function; only that server function uses the service-role key.
- Guest search persistence is implemented without requiring account creation. Supabase Auth is reserved for a later account/login phase.

## Partner integration — pending
Travelpayouts is the initial partner candidate. Do not hardcode a domain until the owner confirms the final purchased domain. After the partner Project is created:
1. Confirm which flight and accommodation brands are enabled.
2. Identify approved widgets, search forms, white-label options and API products.
3. Use server-side adapters for APIs that explicitly grant access.
4. Implement affiliate attribution and partner booking handoff.
5. Test actual search results and click-through attribution.

Some live search APIs require separate approval. Until approval and credentials are available, the site must show a clear not-connected state rather than invented fares or availability.

## Remaining launch work
- Create a dedicated search results page and connect it to approved partner inventory.
- Add destination detail pages and genuine travel content.
- Add Gemini-powered travel planning after the assistant is adapted to this product.
- Add privacy, cookie, affiliate disclosure and partner terms pages.
- Add end-to-end testing for search, booking handoff, mobile layout and affiliate attribution.
