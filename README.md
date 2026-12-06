# PrimeWebs Travel

The repository is being rebuilt from an AI website generator into an international travel discovery and affiliate platform.

## Product direction
- Flight search: origin, destination, dates, traveller count and direct-flight preference.
- Accommodation search: destination, check-in/check-out and guest count.
- Combined flight + stay discovery.
- Destination inspiration pages and search entry points for cities and countries.
- Users compare real partner offers and complete bookings with the provider.
- Revenue comes from qualifying affiliate referrals; PrimeWebs does not collect booking payments.

## Current frontend
The active homepage is a responsive travel platform experience with flight/stay/package search controls, destination discovery, mobile navigation and a dedicated search handoff page. It does not fabricate fares, room inventory, ratings or booking confirmations.

## Partner integration
Travelpayouts is the initial partner candidate. Create a Project for the final domain after it has been confirmed. Use approved search forms/widgets or white-label tools first where appropriate. Advanced live search APIs can require separate approval and must follow provider rules. API requests and private tokens stay server-side.

## Existing infrastructure and secrets
- Preserve Vercel environment variables, including GEMINI_API_KEY and ANTHROPIC_API_KEY.
- Never put secret tokens in browser JavaScript or public repository files.
- Keep Supabase authentication, persistence code, tables and data.
- Keep Vercel hosting/configuration.
- The previous 3D website generator and GLB model endpoint have been retired (HTTP 410); legacy dashboard entry pages redirect to the travel homepage.
- Gemini/Claude credentials are retained for a future travel-planning assistant; they are not sources of live fares or hotel availability.

## Search status
Until an approved travel partner integration is configured, the search page explains that live results are not connected. Do not invent prices, availability, ratings, or confirmation details.

## Checks
Run `npm test` to validate JavaScript syntax, travel UI requirements and retained persistence tests.
