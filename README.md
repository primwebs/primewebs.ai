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
The search interface is prepared for approved travel inventory and affiliate partners. Live flight fares, accommodation availability, booking links and payment confirmation must only be enabled after the selected provider integration is configured and tested. Until then, the site does not display invented fares, room availability, ratings or booking confirmations. Reservations and payments are completed with the relevant travel provider.

## Infrastructure
- Vercel hosting and security headers remain in place.
- Supabase project configuration and existing migrations are retained.
- Existing Vercel environment variables and credentials are not changed.
- Private credentials must remain in Vercel environment variables and must never be committed to this repository.

## Validation
Run `npm test` to check JavaScript syntax and the active travel-platform requirements.
