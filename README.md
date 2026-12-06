# PrimeWebs Travel

PrimeWebs Travel helps people discover destinations and plan flights, accommodation and combined trips.

## Current experience
- Flight search with airport autocomplete, journey type, dates, traveller details and cabin class.
- Accommodation search with guest and room details.
- Combined flight + stay discovery.
- Destination inspiration and responsive mobile navigation.
- A dedicated search handoff that preserves the selected trip criteria.

## Booking and partner data
The search interface is being prepared for approved travel inventory and affiliate partners. Until a provider is connected and its live results are verified, the site does not display invented fares, room availability, ratings or booking confirmations. Reservations and payments will be completed with the relevant travel provider.

## Infrastructure
- Vercel hosting and security headers remain in place.
- Supabase project configuration and existing migrations are retained for the booking platform.
- Existing Vercel environment variables and credentials are not changed by repository cleanup.
- Gemini and Anthropic credentials may be used later for travel inspiration and trip-planning assistance; they are not sources of live prices or availability.
- Private credentials must remain in Vercel environment variables and must never be committed to this repository.

## Validation
Run `npm test` to check JavaScript syntax and the active travel-platform requirements.
