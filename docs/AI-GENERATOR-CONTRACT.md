# PRIME WEBS AI — current generator contract

**Status:** Active specification, 29 November 2026  
**Implementation source of truth:** `api/ai.js`, `app.js`, `styles.css`, `pw-supabase.js`, and the regression tests under `scripts/`.

This file consolidates the generator rules so older Claude/ChatGPT handover notes cannot accidentally override the code that is actually deployed.

## 1. Website output

- Generate a complete business website, not a generic one-page demo. New builds must include at least two independently navigable subpages; add three to six when the business has enough distinct content.
- Use multiple pages when the business needs them: services, about, contact, booking, menu, pricing, portfolio, team, etc.
- Navigation and calls to action must point to the relevant page or action. If booking is requested or the homepage includes a booking CTA/block, require a dedicated page with slug `booking` and a booking block.
- Use the supplied business facts, service list, location, contact information, images and brand preferences.
- Never invent years of experience, ratings, reviews, customer counts, certifications, addresses, prices or business claims.
- Do not insert PRIME WEBS support email or phone details into a customer's website when the customer has not supplied contact information.
- Support Danish and English naturally; preserve the language used by the business prompt unless the user asks to change it.
- An edit must preserve unrelated pages, sections and existing user content.

## 2. Required 3D experience

- Every generated homepage has exactly one `threeD` block with `shape: "walkthrough"` and scroll-driven motion.
- Subpages do not get extra 3D walkthrough blocks.
- The scene is built from procedural Three.js geometry and materials. External GLB/GLTF model files, external model downloads and image-plane substitutes are not part of this walkthrough.
- Use the existing shared Three.js renderer, Lenis scroll controller and GSAP ScrollTrigger runtime; do not create a second animation director or a second scroll controller.
- The generated-site walkthrough is pinned for approximately six viewport heights, with nine camera beats and six normalized stage captions.
- House/property scenes include the hinged cutaway roof opening/fading sequence and distinct interior areas.
- Other industries use their own scene journey and moving props: automotive/workshop, barber/salon, trades, restaurant, gym and property/home.
- Reduced-motion preferences must be respected while retaining a usable scene.

## 3. AI provider responsibilities

- Gemini is the preferred website-generation/edit provider when configured.
- Claude is the fallback when Gemini is unavailable, times out, is rate-limited, or returns unusable output. Invalid Gemini credentials remain visible errors; Claude must not hide a bad key.
- Claude can run directly when Gemini is not configured but an Anthropic key is present.
- For editor edits, Gemini updates the website JSON and Claude separately writes the short, natural-language chat response when the Anthropic key is available. If that optional Claude reply fails, the Gemini reply remains usable.
- Provider calls have bounded timeouts so a Gemini timeout plus Claude fallback can complete within the Vercel function budget.
- Do not add a local fake generator or a demo website as a successful fallback.

## 4. Credits and persistence

- New website generation costs 6 credits; an edit costs 1 credit.
- The server checks the signed-in user's credit account before calling a model and records the charge through the protected `spend_credits` RPC after successful generation.
- Owner and admin roles receive unlimited credits server-side.
- The browser balance is display-only; it is not an authorization mechanism and must not perform a second deduction.
- Project IDs remain stable across local and cloud saves.
- Identical copies of the same website content are shown as one project card. Distinct site versions remain separate; the most complete history/chat/future arrays are preserved. Duplicate database rows are not deleted automatically.

## 5. Images and booking

- Optional image enrichment uses authenticated Openverse stock-image search with commercial-use filtering and attribution metadata and a best-effort per-instance user/IP rate limit. It is not AI image generation.
- Image enrichment runs after the first editor preview opens; it must not block the primary Build flow or overwrite a project that the user has edited in the meantime.
- Do not create a gallery automatically unless the brief asks for one.
- Booking forms submit through the Supabase `submit_booking` RPC and save requests to `booking_requests`.
- Booking is request capture, not live calendar availability. Email/SMS notifications and calendar integrations are not currently connected.

## 6. Workspace appearance

- PRIME WEBS workspace uses the pale-blue/white application theme.
- Generated customer websites have their own design systems and must not be forced into the workspace palette.
- Idle Builder preview must be an honest empty state. It must not display fictional customer testimonials, experience claims or sample-business metrics.

## 7. Regression tests

Run `npm test`. It includes:
- Source and architectural contract checks
- Local/cloud persistence tests
- AI route tests for authentication, Gemini success, Claude fallback, invalid credentials, server-side credit enforcement, owner/admin unlimited credits, editor chat routing and 3D sanitization
- Duplicate-project reconciliation tests

## 8. Known gaps — do not describe these as complete

- AI-generated image creation is not integrated; image support currently retrieves licensed stock imagery.
- Domain purchase, custom DNS/SSL, and full publish/unpublish/restore hosting workflows are not complete.
- Lead Finder does not yet provide a fully verified, live Google Maps lead pipeline.
- Finance/payment processing and subscription billing are not fully integrated.
- Visitor analytics are not connected to a live analytics provider.
- Booking requests are stored, but live availability checks and automatic notifications are not connected.
- A logged-in production Build has not yet been verified end-to-end in a real owner browser session.

