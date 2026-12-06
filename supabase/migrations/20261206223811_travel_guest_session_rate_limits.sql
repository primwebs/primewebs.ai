-- Guest-session abuse protection for public travel endpoints.
-- IP addresses are never stored; only SHA-256 hashes are retained.
create table if not exists travel_private.api_rate_limits (
  ip_hash text primary key,
  window_started_at timestamptz not null default now(),
  request_count integer not null default 0 check (request_count >= 0),
  blocked_until timestamptz,
  updated_at timestamptz not null default now()
);
alter table travel_private.api_rate_limits enable row level security;
revoke all on table travel_private.api_rate_limits from public, anon, authenticated;
grant select, insert, update, delete on table travel_private.api_rate_limits to service_role;
comment on table travel_private.api_rate_limits is
  'Private abuse-control counters for public guest travel endpoints. IP addresses are never stored, only SHA-256 hashes.';
