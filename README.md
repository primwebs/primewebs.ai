# PrimeWebs Travel

PrimeWebs.site is being rebuilt as a travel discovery and affiliate platform. The old AI website-builder interface is no longer the active homepage.

## Current direction
- Search journeys by origin, destination, dates and travellers.
- Discover flights, accommodation and combined trip options.
- Send users to approved travel partners to complete bookings.
- Earn affiliate commission where the partner program attributes a qualifying booking.
- Use Gemini later as a travel-planning assistant; Gemini is not a source of live fares or room inventory.

## Travel partner setup
Start by creating a free Travelpayouts account:

https://www.travelpayouts.com/en/

Create a Project for the website:
- Website: https://primewebs.site
- Project type: website
- Describe it accurately as a travel discovery / comparison website.
- Complete email verification and the website ownership/Drive step requested by Travelpayouts.
- Review which flight and accommodation brands, widgets, white-label tools and API products are actually enabled for the Project.

Some programs and advanced tools require a review or separate approval. Do not assume every brand or API is enabled automatically.

## Integration status
The current frontend is a first travel-platform shell. It does not yet show live flight prices, hotel availability or bookable offers. The search form currently captures the user's search criteria and explicitly tells the user that partner inventory has not yet been connected. Never display fabricated prices, availability, ratings or booking confirmations.

After the Travelpayouts Project is approved, configure the exact approved affiliate tools. Prefer approved search forms/widgets or white-label tools first; add server-side API integrations only where the provider grants API access and documents the required authentication, caching and attribution rules.

## Secrets and existing infrastructure
- Preserve Vercel environment variables and existing API keys.
- Never put Gemini, Travelpayouts, Supabase or other secret tokens in browser JavaScript or public repository files.
- Keep provider credentials in Vercel Environment Variables.
- Existing Supabase integration and database are retained for later accounts, saved trips and preferences.
- Existing AI server endpoint is retained for later conversion into a travel assistant; it must not be exposed as a website generator in the new UI.
- Do not delete Supabase tables, migrations, auth configuration or Vercel environment variables as part of this redesign.

## Local checks
Run:
```sh
npm test
```

This checks JavaScript syntax, the new travel UI contract and the retained Supabase persistence tests.
