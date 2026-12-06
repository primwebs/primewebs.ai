alter table travel_private.searches
  add column if not exists via_name text,
  add column if not exists via_iata char(3),
  add column if not exists direct_only boolean not null default false;
alter table travel_private.searches
  add constraint searches_via_iata_check check (via_iata is null or via_iata ~ '^[A-Z]{3}$');
comment on column travel_private.searches.via_name is 'Optional intermediate stop for the current multi-city search form.';
comment on column travel_private.searches.direct_only is 'Whether the traveller requested non-stop flights only.';
