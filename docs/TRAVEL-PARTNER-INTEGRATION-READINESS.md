# PrimeWebs Travel — verified commerce readiness

Last audited: 6 December 2026
Repository: `primwebs/primewebs.ai`
Production site: `https://primewebs.site`

## Executive status

The travel homepage, search form and guest search-history persistence are in place. The project is **not yet ready to accept bookings or payments**. No live travel provider, checkout/payment integration, booking confirmation webhook, or transactional email service is currently implemented.

This document distinguishes verified implementation from planned work. Do not describe a feature as connected or live until its end-to-end test has passed.

## Verified implementation today

- The active homepage is an English travel discovery interface for flights, stays and combined trips.
- The browser captures trip criteria and navigates to `search.html`.
- `search.js` renders the user's search summary. It does not retrieve provider inventory or prices.
- The browser calls `POST /api/travel/guest` to persist a guest search.
- `api/travel/guest.js` forwards to the Supabase Edge Function `travel-guest`.
- The Edge Function is active and uses the server-side service role to call the restricted `travel_guest_write` RPC.
- Supabase has private travel tables for customer profiles, traveller profiles, searches, partner clickouts, partner booking metadata and API rate limits. The private schema is not exposed to the public Data API.
- Vercel production deployment is READY on the current main branch.
- The Vercel project contains an existing server-side secret named `gemini` (legacy environment variable name) and the existing Anthropic secret. They are preserved. No current travel route uses Gemini.
- Existing Supabase public configuration and guest persistence environment configuration are present in Vercel. Secret values must never be printed, copied to source control or exposed to the browser.

## Explicitly not implemented

- No actual `/api/travel/search` provider adapter exists yet.
- No Travelpayouts live API, widget, white-label search or approved partner inventory is connected.
- No live fares, hotel room inventory, availability or partner booking links are returned.
- No PrimeWebs checkout or payment processor is connected.
- No signed payment/partner booking webhook is implemented.
- No ticket delivery or transactional email provider is connected.
- No booking confirmation email is sent by PrimeWebs.
- No end-to-end browser POST from the live site through Vercel, Edge Function and Supabase has yet been confirmed.
- The booking and clickout tables are currently empty; schema readiness is not proof of completed bookings.

## Gemini API — correct role

Gemini is optional for travel inventory and must never be used to fabricate flight prices, hotel rates, seat availability, booking references or tickets.

Recommended use after the core provider search is working:
1. A separate server-only route such as `POST /api/travel/assistant`.
2. Read the already-configured legacy secret from `process.env.gemini`; optionally support `GEMINI_API_KEY` as a future canonical alias. Do not rename, rotate or delete the current Vercel secret during preparation.
3. Keep the key exclusively in Vercel server environment variables. Never put it in `app.js`, `search.js`, HTML, local storage, public Supabase config or GitHub.
4. Use Gemini to interpret natural-language travel preferences, suggest destinations, build itineraries and explain differences between real provider offers.
5. Ground comparisons in the provider result IDs and fields returned by the travel adapter. The model may summarise those facts but may not create missing offers or change prices.
6. Apply request validation, per-IP/session rate limits, timeouts, token limits, safe output rendering and clear disclosure that suggestions are AI-assisted.
7. Gemini failure must not block ordinary search or partner checkout.

Do not spend Gemini tokens on every search. Invoke it only when the user explicitly uses the assistant or requests AI planning.

## Booking model — decision required before checkout work

The current product plan describes an affiliate/referral model: PrimeWebs displays partner offers and sends the customer to the travel provider to complete the booking and payment.

### Model A — partner checkout / affiliate (current planned model)

- Partner is merchant of record and handles card data, payment, ticketing, cancellations and official booking confirmation.
- PrimeWebs records the search and affiliate click reference.
- If the partner supplies a verified conversion postback/webhook or reporting API, PrimeWebs can reconcile a booking status and commission.
- The airline/OTA sends the official ticket and booking confirmation to the customer.
- PrimeWebs may send a separate email with the search summary, partner handoff and support/disclosure details, but must not call it an e-ticket or claim the booking is confirmed without partner confirmation.
- This is the lowest-complexity model and best matches the existing product plan.

### Model B — PrimeWebs checkout and ticket issuance

- Requires a travel supplier with explicit booking/ticketing API rights, not just an affiliate link or search API.
- Requires a payment service provider account, checkout/session creation, signed payment webhooks, idempotency, refunds/chargeback handling, booking state machine, supplier booking confirmation, ticket/PNR retrieval and failure recovery.
- Requires a transactional email service and reliable delivery queue.
- Requires appropriate business, consumer-law, tax, privacy, payment and travel-seller compliance review.
- PrimeWebs must not collect or store raw card data or passport documents in Supabase. Use hosted payment and supplier booking flows where possible.
- A successful card payment alone is not proof that a ticket was issued. Only the supplier's verified booking/ticket response can move the order to ticketed/confirmed.

Do not build a payment form until the owner explicitly chooses Model A or Model B and the supplier contract/API capabilities are known.

## Target architecture once the model and partner are confirmed

```
Browser search
  -> Vercel /api/travel/search
  -> approved partner adapter (server-side credentials)
  -> normalized, timestamped offers
  -> browser results with provider attribution
  -> partner clickout OR PrimeWebs hosted checkout (model-dependent)

Supabase (private)
  -> guest/customer profiles
  -> search history
  -> partner clickouts
  -> booking/order metadata and state transitions
  -> webhook event deduplication / audit trail
  -> email outbox and delivery status

Verified partner/payment webhook
  -> Vercel webhook endpoint
  -> signature verification + idempotency
  -> update booking/order state
  -> queue transactional email
  -> email provider sends only the correct confirmed status
```

All partner credentials, payment secrets and email API keys must stay server-side. Webhooks must be signature-verified and idempotent. Email sends must be retriable without duplicate ticket messages.

## Database work still needed

The existing `booking_records` table is partner metadata, not a complete order/payment system. After choosing the booking model, design only the required additions:
- a booking/order record with stable internal ID, provider, external booking reference, state, currency and amount;
- a webhook event ledger with unique provider event ID for replay protection;
- an email outbox/delivery table with template, recipient, status, retry count and provider message ID;
- explicit data retention and deletion rules;
- no raw card numbers, CVV, passport scans or identity-document data.

For affiliate-only Model A, avoid creating a full payment ledger. Store only clickouts and partner-confirmed conversion metadata that the partner contract actually provides.

## Work sequence

1. **Resolve booking model** (affiliate handoff versus PrimeWebs checkout).
2. **Confirm partner account and permissions**: identify exactly which flight/hotel products, APIs, widgets and conversion postbacks are approved. Do not assume one Travelpayouts credential enables every product.
3. Implement a real server-side provider adapter and normalized result schema; no mock fares.
4. Verify search results, currency, taxes, baggage, cancellation conditions, timestamps and affiliate attribution against live partner responses.
5. Implement the selected booking/clickout state machine and verified webhook flow.
6. Add a transactional email provider and templates; only send official ticket/confirmation email when the responsible supplier confirms ticket issuance.
7. Add privacy policy, cookie consent, affiliate disclosure, terms, support and company contact details.
8. Run live end-to-end tests, mobile/accessibility checks, webhook replay tests and email-delivery tests before launch.

## Safety rules

- Keep all work on a feature branch and merge through a pull request after checks pass.
- Preserve the existing Vercel and Supabase setup, current secrets and rollback path.
- Never expose secret values in chat, logs, browser code or GitHub.
- Never infer a live price or booking from Gemini output.
- Never claim that a redirect is a confirmed booking.
- Never send an email that looks like an official ticket unless a verified supplier booking/ticket response exists.
- Do not change the live homepage or production payment state while the booking model and partner permissions are unresolved.
