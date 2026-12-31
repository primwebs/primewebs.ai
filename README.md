# GoHoliday

GoHoliday helps travellers discover destinations and plan flights, accommodation and combined trips.

## Current experience
- Flight search with airport autocomplete, journey type, dates, traveller details and cabin class.
- Accommodation search with guest and room details.
- Combined flight + stay discovery.
- Destination inspiration and responsive mobile navigation.
- A dedicated search handoff that preserves the selected trip criteria.
- GoHoliday branding across the homepage and search journey.

## Booking and partner data
Flight searches open Aviasales with the route, dates and travellers filled in. The Travelpayouts Drive script turns those links into partner links, which requires that the Aviasales program is connected to the GoHoliday project in Travelpayouts. Booking and payment happen with the travel provider. Hotel search is not connected yet, and the site never shows invented fares, availability or ratings.

## Infrastructure
- Vercel hosting and security headers remain in place.
- Supabase project configuration and existing migrations are retained.
- Existing Vercel environment variables and credentials are not changed.
- Private credentials must remain in Vercel environment variables and must never be committed to this repository.

## Validation
Run `npm test` to check JavaScript syntax and the active travel-platform requirements.
