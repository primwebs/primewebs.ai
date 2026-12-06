# PrimeWebs Travel — rebuild notes

## Product
PrimeWebs.site is no longer an AI website generator. It is becoming a travel discovery and affiliate platform, conceptually similar to a flight + accommodation comparison site.

Users should be able to enter:
- departure city
- destination
- departure and return dates
- traveller count
- search type: flights, stays, or combined trip

The platform should show real partner-provided offers only. Booking/payment/fulfilment happens on the travel partner's website unless a future approved provider agreement supports another flow.

## Existing foundation to preserve
- Vercel hosting and deployment configuration
- Supabase authentication and persistence code
- Gemini API key and existing server-side environment variables
- Existing API integrations and environment variables
- Existing repository history and archived dashboard files

Do not expose secrets, rotate credentials, delete Supabase data, or remove environment variables during the redesign.

## Current implementation status
- The active `index.html`, `app.js` and `styles.css` are now a responsive PrimeWebs Travel landing/search shell.
- The previous generator UI is no longer loaded by the active entry page.
- Search tabs exist for flights, stays and combined trips.
- Destination cards currently include Rome, Berlin, Spain and Bucharest.
- Search currently captures criteria and clearly states that live inventory is not yet connected.
- No fake flight prices, hotel availability or booking confirmations are displayed.
- The old AI endpoint and Supabase integration are retained, not deleted. The AI endpoint must be redesigned as a travel assistant before being called by the new frontend.

## Partner integration — pending account setup
Primary initial partner candidate: Travelpayouts (free signup).
Website: https://www.travelpayouts.com/en/

After account creation:
1. Create a website Project for https://primewebs.site.
2. Complete email and site verification steps.
3. Review the specific brands and products available to the Project.
4. Identify approved flight and accommodation search tools.
5. Check whether API or white-label access is enabled; some tools/programs require review.
6. Add affiliate IDs/tokens only as Vercel environment variables or public IDs where provider documentation explicitly says they are public.
7. Test attribution and outbound booking links end-to-end.

Do not assume free signup means every live API or every partner program is automatically approved.

## Next engineering phases
1. Add approved partner widgets/search tools for flights and stays.
2. Build server-side API adapters only for providers that grant access.
3. Add destination result pages and real offer cards using live partner data.
4. Convert Gemini endpoint into an optional travel-planning assistant. Gemini may interpret preferences and help plan itineraries; live prices/availability must come from partner inventory APIs.
5. Add saved trips and user preferences using retained Supabase auth/database.
6. Add privacy, cookie, affiliate disclosure and partner terms pages before public launch.
7. Test accessibility, mobile layouts, search tracking, partner attribution, timeouts and error states.

## Important
The current UI is a first shell, not a finished booking product. Do not describe it as live or bookable until partner inventory and attribution have been connected and tested.
