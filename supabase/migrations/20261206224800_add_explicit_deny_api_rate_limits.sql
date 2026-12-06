create policy deny_client_access_api_rate_limits on travel_private.api_rate_limits for all to anon, authenticated using (false) with check (false);
