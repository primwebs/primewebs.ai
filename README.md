# GoHoliday

GoHoliday helps travellers discover destinations and plan flights, accommodation and combined trips.

## Current experience
- Flight search with airport autocomplete, journey type, dates, traveller details and cabin class.
- Accommodation search with guest and room details.
- Combined flight + stay discovery.
- One date field: the first click is the start, the second click is the end (`calendar.js`).
- Spanish is the main language; English lives under `/en/`. Script texts are in `text.js`.
- Destination pages under `/destinos/` and `/en/destinations/`, written by `node scripts/build-destinations.js`. Edit the texts there, then run it again.
- A dedicated search handoff that preserves the selected trip criteria.
- GoHoliday branding across the homepage and search journey.

## Booking and partner data
Flight searches open Aviasales. Hotel searches and things to do open Klook. Links use the Travelpayouts partner template and work without cookies. Booking and payment happen with the provider. Travelpayouts Drive and saved searches start only after cookie consent. The site never shows invented fares, availability or ratings.

## Infrastructure
- Vercel hosting and security headers remain in place.
- Supabase project configuration and existing migrations are retained.
- Existing Vercel environment variables and credentials are not changed.
- Private credentials must remain in Vercel environment variables and must never be committed to this repository.

## Validation
Run `npm test` to check JavaScript syntax and the active travel-platform requirements.
