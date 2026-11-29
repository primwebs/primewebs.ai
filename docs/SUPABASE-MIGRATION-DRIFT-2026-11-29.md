# Supabase schema and migration drift — 29 November 2026

**Important:** This is a read-only audit record. No production database changes were made as part of this review.

## Migration history

The live Supabase project records these six migrations:

| Version | Name | Tracked SQL file in repository |
|---|---|---|
| 20261115003644 | restrict_public_auth_rpc_execution | Missing |
| 20261115004551 | lock_profile_role_column | Missing |
| 20261115170603 | admin_login_rate_limit | Missing |
| 20261117202928 | create_booking_requests_and_public_submit | Missing |
| 20261126225829 | optimize_rls_auth_calls | Present |
| 20261126230521 | create_primewebs_media_bucket | Present |

The repository does not contain the original base-schema migration for core tables such as `profiles`, `projects`, `customers`, `credit_accounts`, `credit_transactions`, and `user_settings`. Therefore the current repository cannot recreate the live database from an empty Supabase project.

The live `owner-session` Edge Function was also deployed without its source being tracked in the repository. Its current deployed source has now been copied into `supabase/functions/owner-session/index.ts`, with `verify_jwt = false` declared in `supabase/config.toml`. The function authenticates requests using the internal `EDGE_INTERNAL_SECRET`, then uses Supabase service-role access for owner lookup and login-attempt throttling. Its required secrets (`SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_ANON_KEY`, and `EDGE_INTERNAL_SECRET`) must remain in Supabase Function Secrets, never in Git.

The media-bucket migration had a malformed quote in the GLB MIME-type list. The tracked SQL has been corrected and narrowed to JPG/PNG/WebP/GIF only. The live `primewebs-media` bucket exists, but it still permits legacy GLB/JSON/octet-stream MIME types until the new `20261129170000_restrict_primewebs_media_to_images.sql` migration is applied. That migration only narrows future uploads; it does not delete existing objects. No production DDL was applied during this audit.

## Current security observations

- RLS is enabled on the public application tables.
- `admin_login_attempts` and `admin_code_attempts` have RLS enabled but no client policies. This is appropriate only while access remains restricted to server-side service-role code.
- `is_primewebs_owner()` and `spend_credits(...)` are SECURITY DEFINER functions exposed to authenticated users. Their intended use is authenticated owner checks and server-authoritative credit charging; their function bodies must continue validating the caller and must keep a fixed `search_path`.
- `submit_booking(...)` is SECURITY DEFINER and executable by `anon`. This is intentional for public booking forms, but it is an externally callable write endpoint. It validates the public site key and input lengths/dates; a separate abuse/rate-limit layer is still recommended.
- Supabase Auth leaked-password protection is disabled and should be enabled in the project Auth settings.
- The performance advisor reports four unused indexes. Do not remove them solely on this observation; usage may be low because the project is still small.
- The health advisor returned no findings.

## Project-row duplication

The live project table contains repeated copies of some website records. The application previously included chat/history/future arrays in its duplicate fingerprint, so two copies of the same current website could still render as separate cards if their chat histories differed.

The read-only audit found 42 project rows representing 31 distinct website cards by name/status/domain/plan/site content (11 duplicate rows). The current app change fingerprints the website content and project metadata, preserves distinct site versions, and keeps the richest history/chat/future arrays. It does not delete database rows. No user project data has been deleted.

## Safe next steps

0. Keep the tracked `owner-session` source synchronized with the deployed Edge Function. Its owner email is currently hard-coded in the deployed source; consider moving it to an `OWNER_EMAIL` Function Secret in a separately reviewed change.

1. Recover or reconstruct the four missing historical migration files from authoritative SQL, not from guesses.
2. Create a reproducible baseline schema for a fresh project, including constraints, indexes, functions, triggers, grants and RLS policies.
3. Validate that baseline against a disposable Supabase branch before applying anything to production.
4. Decide whether to remove the unused `admin_code_attempts` table/indexes after confirming no external job uses them.
5. Add rate limiting for public booking submissions before exposing booking broadly.
6. Enable leaked-password protection in Supabase Auth.

Do not reset, rebase or drop production schema objects to address this drift.
