# PRIME WEBS AI — AI Builder and product quality audit
**Historical audit date:** 2026-11-26

> This document began as a 26 November snapshot. The current implementation status is appended at the end; use `docs/AI-GENERATOR-CONTRACT.md` as the active generator rules.  
**Scope:** Existing main-branch implementation, with the current AI editor context improvement recorded on `feature/ai-visual-chat-upgrade-20261126`. This is an implementation audit, not a claim that every item has passed browser-level QA.

## Guardrails
- Keep the existing app entry point (`index.html` + `app.js` + `styles.css`) and existing Supabase project/data.
- Do not rebuild existing modules or add parallel dashboard/editor systems.
- Do not change production/main while reviewing. Work on this feature branch and use a pull request for review.
- Payments, the full Lead Finder, and hosting/publication/domain automation are intentionally deferred to the final phase.
- A feature shown in the UI is not counted as complete until its real action and persistence are verified.

## Existing capabilities confirmed in source
- The current app contains an AI editor that calls `/api/ai`; it does not silently fall back to the demo generator when the API fails.
- The server supports Gemini generation with Anthropic fallback, and an optional Anthropic conversational reply layer when Gemini is the active website provider.
- Edit requests include the current site JSON and recent chat history.
- The renderer already supports multi-page site data and blocks including hero, features, about, services, pricing, team, steps, FAQ, CTA, gallery, booking, contact, reviews, map and threeD.
- The active frontend invariant normalizes one procedural walkthrough for the business industry. Openverse stock-image retrieval is handled separately by `api/images.js`; it is not AI image generation.
- Hero/about/service images can also be enriched from Openverse after the editor opens; existing user images are preserved. Galleries are not added automatically.
- The active Three.js walkthrough is procedural-only. The dormant GLTFLoader, public model proxy and GLB upload UI were removed on 2026-11-29 because they conflicted with the current walkthrough contract.
- The app has local project helpers, project deduplication logic, browser storage, and a Supabase persistence adapter.
- Supabase tables include profiles, credit_accounts, projects, customers, user_settings, credit_transactions and booking_requests (verify exact live schema before any migration).
- Existing UI modules include finance/invoice screens, lead tools and domain screens; their presence does not prove external payment, lead-data or hosting integrations exist.

## 30 improvement opportunities — without duplicating existing work

### AI understanding, conversation and editing
1. **Longer, more useful edit memory — IMPLEMENTED ON THIS BRANCH.** The frontend now sends up to 13 previous chat messages plus the current request; the server accepts up to 14 messages, 1,600 characters each, with a 16 KB cap (previously the frontend sent only 9 previous messages and the server allowed 10 / 1,200 characters / 10 KB). Verify against real multi-turn edits.
2. **Structured conversation memory — NEXT.** Preserve explicit preferences (language, colours, style, target audience, requested pages, constraints) as compact context instead of relying only on raw chat text.
3. **Intent classification — NEXT.** Distinguish questions, content edits, visual redesigns, new pages, image requests and functional requests before changing site JSON.
4. **Clarifying-question discipline — NEXT.** Ask one focused question only when a missing fact blocks a safe result; otherwise make a reasonable design decision.
5. **Change summaries — NEXT.** Return a concise, accurate summary of the actual changed blocks/pages, not a generic success message.
6. **Edit-scope protection — NEXT.** For a targeted edit, compare before/after and preserve unrelated page/block IDs, content and settings.
7. **Safer whole-site edits — NEXT.** Require all pages to be returned and validate that navigation, slugs and cross-page links remain connected.
8. **Repair/retry for malformed JSON — NEXT.** Add a bounded JSON-repair/validation retry for truncated or malformed model output, without silently replacing the real AI with demo output.
9. **Provider observability — NEXT.** Record provider, latency, retry/fallback and validation outcomes without logging secrets or sensitive site content.
10. **Regression prompt suite — NEXT.** Add repeatable Danish and English test cases for generation, short follow-ups, targeted edits, full redesigns, booking and multi-page preservation.

### Visual quality, images and 3D
11. **Real stock-image retrieval — PARTIAL.** `api/images.js` uses Openverse with commercial-use filtering, attribution metadata, a best-effort per-instance per-user/IP rate limit and a bounded timeout. This retrieves stock imagery; it is not AI image generation.
12. **Image intent and placement — PARTIAL.** Openverse queries use industry/service terms and enrich selected image slots; per-section semantic ranking and more detailed visual QA remain next.
13. **Image quality and licensing metadata — PARTIAL.** Openverse attribution, license and source URL are retained; relevance and resolution still need browser-level QA.
14. **Responsive image delivery — NEXT.** Use suitable image sizes, lazy loading, aspect ratios and fallbacks; avoid huge base64 images in saved project JSON.
15. **Background-image support — PARTIAL.** The current hero/about renderer supports an image beside content, but there is no confirmed general-purpose section background-image schema. Add it only with explicit sanitizer and renderer support.
16. **External GLB catalog — REMOVED FROM ACTIVE WALKTHROUGH.** The current generator contract is procedural Three.js only. The unused public model proxy, dormant GLTFLoader runtime and incompatible editor upload control have been removed.
17. **Procedural 3D defaults — PARTIAL.** All active industry journeys use procedural geometry and materials. Realism, richer props and scene art direction still need visual QA; external GLB assets are intentionally not used.
18. **3D loading and failure states — PROCEDURAL RUNTIME.** The active walkthrough does not load external models. WebGL fallback, reduced-motion behavior, memory cleanup and mobile performance still require browser testing.
19. **Motion/accessibility controls — PARTIAL.** Animation preferences and reduced-motion guidance exist. Verify every animation respects reduced motion and does not block scrolling, text or CTAs.
20. **Visual design system — NEXT.** Improve varied section composition, typography, contrast, spacing and industry-specific art direction while preserving the current supported block schema.

### Builder, pages and reliability
21. **Multi-page navigation QA — NEEDS RUNTIME TEST.** Confirm page links, slugs, direct navigation, refresh and back navigation work for generated and edited pages.
22. **Booking flow QA — NEEDS RUNTIME TEST.** Confirm the booking page and form save real requests to the existing booking backend; distinguish request capture from calendar availability.
23. **Form delivery and validation — NEEDS RUNTIME TEST.** Verify success/error states, validation, spam protection and persistence for contact/booking forms.
24. **Responsive visual QA — NEEDS RUNTIME TEST.** Test 320, 375, 390, 768, 1024 and desktop widths, including overflow, navigation, images, tables and the chat/preview split.
25. **Editor save/reload QA — NEEDS RUNTIME TEST.** Verify every edit persists across refresh, sign-out/sign-in and a second device; confirm history undo/redo and project identity.
26. **Project deduplication safety — NEEDS TEST.** Existing content-based dedupe is present. Test genuinely different projects with similar content and ensure no valid project is removed or merged.
27. **Error states and diagnostics — NEXT.** Surface actionable provider/network/session errors, request IDs and safe diagnostic details rather than vague generic errors.
28. **Automated checks — MISSING/UNCONFIRMED.** The current package manifest contains no test scripts or dependency list. Add syntax/schema tests first, then browser smoke tests for critical flows.

### Deferred until the final phase (do not start now)
29. **Payments, subscriptions and automated invoicing — DEFERRED.** Existing Finance and invoice UI is not proof of a connected payment processor or recurring billing.
30. **Full Lead Finder and hosting/publication/domains — DEFERRED.** Existing Lead Finder/Domain screens are not proof of automated business-data retrieval, production hosting, SSL, DNS or one-click publication.

## Recommended implementation order
1. Finish the AI editor context/intent and safe-edit improvements (items 2–10).
2. Add a real image provider and image asset pipeline (items 11–15). Do not fabricate image URLs or claim this works until a provider is configured and tested.
3. Improve the existing 3D implementation and realistic asset path (items 16–19), not a second 3D engine.
4. Test and improve the existing builder, pages, forms, persistence and responsive behavior (items 20–28).
5. Only after those are solid, return to the deferred payments, full Lead Finder and hosting/publication work (items 29–30).

## Validation status
- Source inspection: completed for the current app entry point, AI API, renderer, styling and Supabase adapter at a preliminary code-review level.
- Live browser QA: not performed in this audit.
- Production deployment: not changed by this branch.
- Database schema/data: not changed.


## Live Supabase checks (read-only, 2026-11-26)
The connected project was inspected without changing schema or data.

- Confirmed tables: `profiles`, `credit_accounts`, `customers`, `projects`, `user_settings`, `credit_transactions`, `admin_code_attempts`, `admin_login_attempts`, `booking_requests`.
- RLS is enabled on all listed public tables. User-facing tables have owner/self policies. The two admin-attempt tables have no RLS policies; this is consistent with server-only access only if browser roles cannot access them. Keep that invariant and verify API access paths.
- Existing migrations include profile-role locking, admin login rate limiting and public booking submission.
- `spend_credits` checks `auth.uid()`, locks the caller's credit row, refuses invalid amounts and records transactions. Its SECURITY DEFINER warning should be treated as a privilege-review item, not blindly removed; confirm EXECUTE grants remain limited to authenticated users.
- `is_primewebs_owner` checks the caller's own profile role. Review its EXECUTE grants and SECURITY DEFINER ownership/search_path; do not remove it without replacing the existing RLS owner logic.
- `submit_booking` is intentionally callable by the public booking page and uses a per-site public key, validates input lengths/date and writes an owner-linked booking request. Its anon SECURITY DEFINER warning is therefore potentially intentional. Review key entropy/rotation, rate limiting and whether project selection is unambiguous before changing grants.
- Supabase security advisor also reports leaked-password protection disabled. This is an Auth dashboard setting, not a schema migration; enable after confirming the desired login policy.
- Performance advisor reports 9 RLS policies that re-evaluate `auth.uid()` per row and 4 currently unused indexes. These are optimization candidates only; do not rewrite policies or drop indexes without testing query plans and access behavior.
- Current table row counts show the workspace is lightly populated. Do not treat unused indexes as proof they are unnecessary; low traffic can explain this.


## Additional confirmed source-level findings
- **Resolved on main (2026-11-26):** the Website Studio now reads `S.miniTab` and provides working Design, Billeder, Preview and Versioner panels. Design controls update the site theme and animation settings; Billeder lists hero/about/gallery image references and lets the user replace URLs; Preview supports desktop/mobile; Versioner can restore a snapshot. The media panel can upload supported images to Supabase Storage; Openverse stock-photo search is a separate API feature.
- **Resolved/expanded on main (2026-11-26):** the existing visual section editor is now visible below the AI chat and live preview, with add/reorder/remove controls and editable fields. The earlier GLB/GLTF upload control was removed on 2026-11-29 because the required homepage walkthrough is procedural-only and the uploaded model was not rendered by the active scene.
- The current 3D built-in barber chair is assembled from `BoxGeometry` and `CylinderGeometry` primitives. That explains why it can look blocky even though a Three.js scene and rotation controls exist. A realistic barber chair requires a proper model asset, not another primitive shape.
- **Partially resolved on main (2026-11-26):** the Billeder panel is now a working manager for existing image URLs across the homepage and subpages. Openverse stock-photo retrieval and attribution metadata are now connected; automatic image optimization and detailed visual relevance QA remain open.
- The generated contact form currently prepares a `mailto:` message and asks the visitor to press Send in their email app. It is not a server-delivered contact form. Booking requests, by contrast, have a Supabase RPC and a booking-request table.
- Statistics currently describe local workspace/project counts and AI edit activity; they are not real visitor analytics from Google Analytics or another traffic provider.
- The Domains UI explicitly says its search service is not active; displayed example TLD prices are static UI content and must not be treated as live quotes.


## Follow-up changes applied to production main (2026-11-26)

- **Project identity:** corrected the Supabase adapter UUID validator. The previous pattern omitted a UUID separator/segment length, so valid IDs could be regenerated during cloud reconciliation. A mock Supabase integration test now confirms valid IDs remain stable, an offline local project is merged into a non-empty cloud project list, and a newly generated project is upserted with the correct owner ID.
- **Project persistence:** local/cloud reconciliation now runs for each login and merges by stable project ID and updated timestamp rather than importing only when the cloud table is empty. Project/customer sync no longer deletes remote rows merely because a stale browser cache omitted them; explicit delete actions issue targeted database deletes. New project creation and AI edits wait for the write queue and surface a cloud-sync warning if the write fails.
- **Workspace data:** finance records, leads, image references, saved invoices, invoice draft, invoice lines, finance profile, billing-period preference and work-mode preference are included in the existing owner user_settings JSON payload. Invoice draft writes occur on change/blur rather than on every keystroke.
- **RLS performance:** applied migration 20261126225829_optimize_rls_auth_calls, wrapping stable auth helper calls in scalar SELECT expressions for nine policies. The performance advisor no longer reports the nine per-row auth re-evaluation warnings. Four unused indexes remain intentionally untouched because the workspace has low row counts and two indexes support admin rate-limit tables.
- **Website Studio:** exposed the pre-existing visual section editor, added working Design/Billeder/Preview/Versioner tabs, made the earlier 3D upload input functional (that control was removed on 2026-11-29 when the active walkthrough was standardized as procedural-only), added multiline text editing and retained the existing chat/preview layout. Dashboard card typography and spacing received a restrained polish; the existing overall visual direction was preserved.
- **Supabase media storage:** created the public-read `primewebs-media` bucket (20 MB file limit) with authenticated user-folder write/update/delete policies and owner access. The Billeder panel can upload JPG/PNG/WebP/GIF assets for hero/about/gallery and service-card images; project JSON stores public asset URLs rather than large image data URIs. The 3D editor no longer offers GLB/GLTF uploads. Openverse stock search preserves attribution metadata.
- **AI model and image discipline:** switched the default Claude fallback to the currently active `claude-sonnet-5` API model. The image pipeline no longer creates a gallery on every new website; by default it uses a small set of relevant unique images, and only adds a gallery when the user explicitly asks for images or an existing gallery needs filling. Automotive sites are excluded from generic stock imagery and generic 3D blocks; the dedicated garage experience remains their only animation.
- **Automated checks:** added npm test source validation and a GitHub Actions workflow on pushes and pull requests. This is syntax and source-contract validation, not a substitute for browser-level end-to-end testing.

## Updated SiteDrop parity gaps

Based on SiteDrop's public November 2026 product notes, the largest remaining gaps are:
1. Automatic image optimization and richer relevance QA; direct user uploads use Supabase Storage and Openverse stock results retain attribution.
2. Full publication/hosting with isolated site URLs, custom-domain purchase/connection, DNS, SSL and rollback.
3. A provider-backed Lead Finder with real business results, website-presence filtering, deduplication and export.
4. A real contact-form inbox/server delivery and visitor analytics.
5. Integrated payments, recurring subscriptions and invoice/payment tracking.
6. A post scheduler for Instagram/TikTok/Facebook/YouTube.
7. Project-level connectors (SiteDrop lists 18 integrations) and a secure connector credential model.
8. Photo-to-walkthrough video generation.

Do not count these as implemented until the provider/backend action is connected and tested. Preserve the existing PrimeWebs architecture and Supabase project; do not add mock controls that imply an integration exists.


## Deployment gate

- Main branch head: 2f226425fb5d452c8cde4ad9f0a21937c46c707c. GitHub Actions `npm test` passed on this exact commit, including syntax checks, source contracts, mocked offline/cloud project reconciliation, invoice/settings persistence, stable UUIDs and Supabase Storage upload behavior.
- The latest Vercel production deployment is still commit aecd985e4b75627728c02670a243bb9624dc8c49 (READY, alias includes primewebs.site). Vercel reports a build-rate-limit failure for the current main head, so the latest cache-bust v8 and later AI/image/media-manager changes are not yet confirmed live. Do not describe them as live until a deployment for the current main SHA is READY and carries the primewebs.site alias.
- Supabase database migrations and the media bucket/policies are applied independently of the Vercel deployment.


## Generator architecture cleanup and 3D walkthrough update (2026-11-29)

- Consolidated the oversized AI system prompt into one canonical 3D contract. The previous prompt contained conflicting instructions: one section required one homepage walkthrough and no subpage scenes, while a later section requested a walkthrough on every generated subpage. The sanitizer already removed subpage 3D blocks. The prompt now consistently requires exactly one homepage walkthrough and zero subpage 3D blocks.
- Removed stale wording about a separate Claude 3D scene director and removed the unused `sceneDirector` provider metadata. Gemini is the preferred website JSON generator; Claude is the fallback/direct generator and provides the short editor chat reply after Gemini edits when configured.
- Extracted business-to-3D journey classification into a testable helper. This fixes false matches caused by generic words such as “home” and the substring “car” in “carpenter”; regression cases now cover carpenters, car repair, homepages for unrelated businesses, and real-estate businesses.
- An earlier GLB catalog integration was removed on 2026-11-29. It conflicted with the procedural-only walkthrough rule and the loader path was dormant in the active runtime.
- The active generator no longer depends on external model URLs or model downloads.
- GitHub Actions source and quality checks passed on commit `4fa33045a8bccd27bc1adb5f0a704fdfbcf84c61`. These checks validate JavaScript syntax, source contracts and existing cloud-persistence regression tests; they are not browser-based visual or WebGL tests.
- Vercel production deployment for the earlier commit reported READY. Mobile visual QA and all business journeys remain outstanding.


## Current verification update — 2026-11-29

The following changes were made in the audit branch after inspecting the current source and live Supabase project:

- **Multi-page output:** New builds are rejected if they contain fewer than two subpages. When booking is requested or the homepage includes a booking CTA/block, a dedicated `booking` page with a booking block is required. Accented page slugs are normalized correctly.
- **Generator rules consolidated:** `docs/AI-GENERATOR-CONTRACT.md` is now the active rule document. It records the procedural-only 3D walkthrough, industry-specific scenes, six captions, nine camera beats, multi-page site rules, no invented business facts, and the actual Gemini/Claude responsibilities.
- **Gemini/Claude responsibilities:** Gemini remains the preferred website JSON generator. Claude is the fallback/direct generator when required and now provides the concise editor chat reply after Gemini edits when the Anthropic key is configured. Claude must not hide invalid Gemini credentials.
- **3D consistency:** Removed the dead GLTFLoader module, the unused public `/api/models` proxy, the GLB upload control and stale model assignments. Both server and client normalize the homepage to one procedural walkthrough; subpages have no walkthrough blocks.
- **Build speed:** Optional Openverse enrichment now runs after the project opens in the editor and is skipped if the user has edited the project in the meantime. It no longer delays the first usable preview.
- **Builder honesty:** Removed the fabricated idle sample site and invented experience/review metrics. The idle preview now states that the real site will appear after generation.
- **Contact accuracy:** New customer websites no longer inherit PRIME WEBS support phone/email when the customer has not supplied contact information.
- **Credit enforcement:** The AI API checks the signed-in user's credit account before calling a model and charges through `spend_credits` after a successful response. Generate costs 6; edit costs 1. Owner/admin roles are unlimited server-side; the browser no longer performs a second deduction.
- **Project duplicates:** Exact duplicate website content now collapses to one card while preserving the most complete history/chat/future arrays. Distinct site versions remain separate. No database rows are deleted.
- **Workspace theme:** Added final light-blue/white overrides for secondary page heroes and AI editor surfaces; generated customer-site themes remain isolated.
- **Image endpoint:** Openverse requests require a Supabase session, use a best-effort per-instance per-user/IP rate limit and have bounded auth/upstream timeouts aligned with the client.
- **CI:** Added AI route, project-deduplication and authenticated image-search tests and removed the duplicate workflow that ran the same `npm test` suite twice.
- **Owner login source:** Retrieved the live `owner-session` Supabase Edge Function and added its source plus `supabase/config.toml` to the repository. Removed unused legacy GitHub cookie-auth endpoints and their obsolete environment variables.
- **Startup reliability:** Added an immediate workspace loading state, a mounted-state check and a 12-second failure fallback so a slow Supabase session lookup does not trigger a premature three-second startup error. Removed the temporary delete-debug script.
- **Project actions:** The project-card Delete action is now clearly red, separate from the blue Edit action, and requires confirmation.
- **Canonical domain:** Vercel redirect rules now send the old `primewebsai.vercel.app` alias and `www.primewebs.site` to `https://primewebs.site`, while the legacy `/dashboard/*` and `/crm/*` prototype paths redirect to the active app. These rules still need a successful Vercel deployment before they become live.

### Live checks and remaining gaps

- Live Supabase was inspected read-only. The `primewebs-media` bucket exists, but its current allowlist still contains legacy GLB/JSON/octet-stream types. The repository now restricts new uploads to JPG/PNG/WebP/GIF and includes a follow-up migration to narrow the live bucket. The malformed quote in the tracked migration has been corrected; no production DDL was applied.
- The live database records six migrations, but only two migration SQL files are tracked. The initial core schema and four historical migrations are missing from the repository. See `docs/SUPABASE-MIGRATION-DRIFT-2026-11-29.md`. This remains a recovery/reproducibility gap; no production DDL was applied.
- The security advisor flags the public `submit_booking` SECURITY DEFINER RPC. It is intentionally callable by `anon` for public booking forms and validates the site key and input, but it still needs a dedicated abuse/rate-limit layer.
- Supabase Auth leaked-password protection is disabled. Enable it in Auth settings.
- A logged-in production Build has not yet been run in the real owner session. CI tests exercise the API route with mocked Supabase/Gemini/Claude responses; they do not prove the live keys, live account credits and production generation all work together.
- Domain/DNS/SSL publishing, full lead-data retrieval, payments/subscriptions, visitor analytics, booking availability and automatic booking notifications remain incomplete.

