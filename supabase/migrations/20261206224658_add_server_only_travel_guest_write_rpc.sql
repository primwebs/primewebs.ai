create or replace function public.travel_guest_write(
  p_action text, p_visitor_hash text, p_ip_hash text, p_language text, p_payload jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, auth, travel_private
as $$
declare
  v_count integer; v_profile_id uuid; v_type text; v_trip text;
  v_departure date; v_return date; v_origin text; v_destination text; v_via text;
  v_origin_iata text; v_destination_iata text; v_via_iata text;
  v_adults integer; v_children integer; v_infants integer; v_rooms integer;
  v_cabin text; v_email text; v_country text;
begin
  if coalesce(auth.role(), '') <> 'service_role' then raise exception 'UNAUTHORIZED_TRAVEL_WRITE'; end if;
  if p_visitor_hash is null or p_visitor_hash !~ '^[a-f0-9]{64}$'
     or p_ip_hash is null or p_ip_hash !~ '^[a-f0-9]{64}$' then raise exception 'INVALID_GUEST_SESSION'; end if;
  if p_action not in ('save_search', 'save_profile') then raise exception 'INVALID_TRAVEL_ACTION'; end if;

  insert into travel_private.api_rate_limits (ip_hash, window_started_at, request_count, updated_at)
  values (p_ip_hash, now(), 1, now())
  on conflict (ip_hash) do update
  set window_started_at = case when travel_private.api_rate_limits.window_started_at <= now() - interval '1 minute' then now() else travel_private.api_rate_limits.window_started_at end,
      request_count = case when travel_private.api_rate_limits.window_started_at <= now() - interval '1 minute' then 1 else travel_private.api_rate_limits.request_count + 1 end,
      updated_at = now()
  returning request_count into v_count;
  if v_count > 30 then raise exception 'TRAVEL_RATE_LIMIT'; end if;

  insert into travel_private.customer_profiles (visitor_key_hash, preferred_language, updated_at)
  values (p_visitor_hash, coalesce(nullif(left(p_language, 8), ''), 'en'), now())
  on conflict (visitor_key_hash) do update
  set preferred_language = excluded.preferred_language, updated_at = now()
  returning id into v_profile_id;

  if p_action = 'save_search' then
    v_type := p_payload->>'type';
    if v_type not in ('flights', 'stays', 'packages') then raise exception 'INVALID_SEARCH_TYPE'; end if;
    v_trip := case when v_type = 'stays' then 'stay' else coalesce(p_payload->>'tripType', 'roundtrip') end;
    if v_trip not in ('roundtrip', 'oneway', 'multicity', 'stay') then raise exception 'INVALID_TRIP_TYPE'; end if;
    if coalesce(p_payload->>'departureDate', '') !~ '^\d{4}-\d{2}-\d{2}$' then raise exception 'INVALID_DEPARTURE_DATE'; end if;
    v_departure := (p_payload->>'departureDate')::date;
    if nullif(p_payload->>'returnDate', '') is not null then
      if (p_payload->>'returnDate') !~ '^\d{4}-\d{2}-\d{2}$' then raise exception 'INVALID_RETURN_DATE'; end if;
      v_return := (p_payload->>'returnDate')::date;
    end if;
    if v_return is not null and v_return < v_departure then raise exception 'INVALID_RETURN_DATE'; end if;
    if v_type = 'stays' and (v_return is null or v_return <= v_departure) then raise exception 'INVALID_STAY_DATES'; end if;

    v_origin := nullif(left(btrim(coalesce(p_payload#>>'{origin,name}', '')), 120), '');
    v_destination := nullif(left(btrim(coalesce(p_payload#>>'{destination,name}', '')), 120), '');
    v_via := nullif(left(btrim(coalesce(p_payload->>'viaName', '')), 120), '');
    v_origin_iata := nullif(p_payload#>>'{origin,iataCode}', '');
    v_destination_iata := nullif(p_payload#>>'{destination,iataCode}', '');
    v_via_iata := nullif(p_payload->>'viaIata', '');
    if v_destination is null or (v_type <> 'stays' and v_origin is null) then raise exception 'INVALID_SEARCH_ROUTE'; end if;
    if v_trip = 'multicity' and v_via is null then raise exception 'INVALID_MULTI_CITY_STOP'; end if;
    if v_origin_iata is not null and v_origin_iata !~ '^[A-Z]{3}$' then v_origin_iata := null; end if;
    if v_destination_iata is not null and v_destination_iata !~ '^[A-Z]{3}$' then v_destination_iata := null; end if;
    if v_via_iata is not null and v_via_iata !~ '^[A-Z]{3}$' then v_via_iata := null; end if;

    v_adults := coalesce(nullif(p_payload->>'adults', '')::integer, 1);
    v_children := coalesce(nullif(p_payload->>'children', '')::integer, 0);
    v_infants := coalesce(nullif(p_payload->>'infants', '')::integer, 0);
    v_rooms := coalesce(nullif(p_payload->>'rooms', '')::integer, 1);
    if v_adults not between 1 and 9 or v_children not between 0 and 8 or v_infants not between 0 and 8 or v_rooms not between 1 and 8 then raise exception 'INVALID_TRAVELLER_COUNTS'; end if;
    v_cabin := case when v_type = 'stays' then null else coalesce(p_payload->>'cabin', 'economy') end;
    if v_cabin is not null and v_cabin not in ('economy', 'premium_economy', 'business', 'first') then raise exception 'INVALID_CABIN'; end if;

    insert into travel_private.searches (
      customer_profile_id, visitor_key_hash, product_type, trip_type, origin_name, origin_iata,
      destination_name, destination_iata, via_name, via_iata, direct_only, departure_date,
      return_date, adults, children, infants, rooms, cabin, currency, expires_at
    ) values (
      v_profile_id, p_visitor_hash, v_type, v_trip,
      case when v_type = 'stays' then null else v_origin end,
      case when v_type = 'stays' then null else v_origin_iata end,
      v_destination, v_destination_iata,
      case when v_trip = 'multicity' then v_via end,
      case when v_trip = 'multicity' then v_via_iata end,
      coalesce((p_payload->>'directOnly')::boolean, false),
      v_departure, v_return, v_adults, v_children, v_infants, v_rooms, v_cabin, 'EUR',
      now() + interval '180 days'
    );
    return jsonb_build_object('ok', true, 'saved', 'search');
  end if;

  v_email := nullif(lower(left(btrim(coalesce(p_payload->>'email', '')), 254)), '');
  v_country := nullif(upper(left(btrim(coalesce(p_payload->>'countryCode', '')), 2)), '');
  if v_email is not null and v_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then raise exception 'INVALID_EMAIL'; end if;
  if v_country is not null and v_country !~ '^[A-Z]{2}$' then raise exception 'INVALID_COUNTRY_CODE'; end if;
  update travel_private.customer_profiles
  set first_name = nullif(left(btrim(coalesce(p_payload->>'firstName', '')), 100), ''),
      last_name = nullif(left(btrim(coalesce(p_payload->>'lastName', '')), 100), ''),
      email = v_email, phone = nullif(left(btrim(coalesce(p_payload->>'phone', '')), 40), ''),
      country_code = v_country,
      marketing_consent_at = case when coalesce((p_payload->>'marketingConsent')::boolean, false) then now() else null end,
      preferred_language = coalesce(nullif(left(p_language, 8), ''), 'en'), updated_at = now()
  where id = v_profile_id;
  return jsonb_build_object('ok', true, 'saved', 'profile');
end;
$$;
revoke all on function public.travel_guest_write(text, text, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.travel_guest_write(text, text, text, text, jsonb) to service_role;
comment on function public.travel_guest_write(text, text, text, text, jsonb) is 'Server-only guest travel write gateway. Fixed search_path, service_role check, hashed-IP rate limits, writes only to travel_private.';
