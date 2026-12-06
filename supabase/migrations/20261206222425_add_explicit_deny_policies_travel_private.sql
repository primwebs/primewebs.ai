create policy deny_client_access_customer_profiles on travel_private.customer_profiles for all to anon, authenticated using (false) with check (false);
create policy deny_client_access_traveler_profiles on travel_private.traveler_profiles for all to anon, authenticated using (false) with check (false);
create policy deny_client_access_searches on travel_private.searches for all to anon, authenticated using (false) with check (false);
create policy deny_client_access_partner_clickouts on travel_private.partner_clickouts for all to anon, authenticated using (false) with check (false);
create policy deny_client_access_booking_records on travel_private.booking_records for all to anon, authenticated using (false) with check (false);
