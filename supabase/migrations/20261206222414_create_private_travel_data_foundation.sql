create schema if not exists travel_private;
revoke all on schema travel_private from public, anon, authenticated;
grant usage on schema travel_private to service_role;

create table if not exists travel_private.customer_profiles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid references auth.users(id) on delete set null,
  visitor_key_hash text unique,
  email text,
  first_name text,
  last_name text,
  phone text,
  country_code char(2),
  preferred_language text not null default 'en',
  marketing_consent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint customer_profiles_identity_check check (auth_user_id is not null or visitor_key_hash is not null),
  constraint customer_profiles_email_length check (email is null or (char_length(email) >= 3 and char_length(email) <= 254)),
  constraint customer_profiles_name_lengths check ((first_name is null or char_length(first_name) <= 100) and (last_name is null or char_length(last_name) <= 100)),
  constraint customer_profiles_phone_length check (phone is null or char_length(phone) <= 40),
  constraint customer_profiles_country_code_check check (country_code is null or country_code ~ '^[A-Z]{2}$')
);

create table if not exists travel_private.traveler_profiles (
  id uuid primary key default gen_random_uuid(),
  customer_profile_id uuid not null references travel_private.customer_profiles(id) on delete cascade,
  first_name text not null,
  last_name text not null,
  traveler_type text not null default 'adult',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint traveler_profiles_traveler_type_check check (traveler_type = any (array['adult','child','infant'])),
  constraint traveler_profiles_name_length check (char_length(first_name) between 1 and 100 and char_length(last_name) between 1 and 100)
);

create table if not exists travel_private.searches (
  id uuid primary key default gen_random_uuid(),
  customer_profile_id uuid references travel_private.customer_profiles(id) on delete set null,
  visitor_key_hash text,
  product_type text not null,
  trip_type text not null,
  origin_name text,
  origin_iata char(3),
  destination_name text not null,
  destination_iata char(3),
  via_name text,
  via_iata char(3),
  departure_date date not null,
  return_date date,
  adults smallint not null default 1,
  children smallint not null default 0,
  infants smallint not null default 0,
  rooms smallint not null default 1,
  cabin text,
  direct_only boolean not null default false,
  currency char(3) not null default 'EUR',
  created_at timestamptz not null default now(),
  expires_at timestamptz,
  constraint searches_product_type_check check (product_type = any (array['flights','stays','packages'])),
  constraint searches_trip_type_check check (trip_type = any (array['roundtrip','oneway','multicity','stay'])),
  constraint searches_adults_check check (adults between 1 and 9),
  constraint searches_children_check check (children between 0 and 8),
  constraint searches_infants_check check (infants between 0 and 8),
  constraint searches_rooms_check check (rooms between 1 and 8),
  constraint searches_cabin_check check (cabin is null or cabin = any (array['economy','premium_economy','business','first'])),
  constraint searches_origin_iata_check check (origin_iata is null or origin_iata ~ '^[A-Z]{3}$'),
  constraint searches_destination_iata_check check (destination_iata is null or destination_iata ~ '^[A-Z]{3}
  constraint searches_return_after_departure check (return_date is null or return_date >= departure_date)
);

create table if not exists travel_private.partner_clickouts (
  id uuid primary key default gen_random_uuid(),
  search_id uuid references travel_private.searches(id) on delete set null,
  partner text not null,
  product_type text not null,
  click_reference text unique,
  clicked_at timestamptz not null default now(),
  attribution jsonb not null default '{}'::jsonb,
  constraint partner_clickouts_product_type_check check (product_type = any (array['flight','hotel','package']))
);

create table if not exists travel_private.booking_records (
  id uuid primary key default gen_random_uuid(),
  customer_profile_id uuid references travel_private.customer_profiles(id) on delete set null,
  search_id uuid references travel_private.searches(id) on delete set null,
  partner text not null,
  partner_booking_reference text,
  status text not null default 'redirected',
  total_amount numeric,
  currency char(3),
  booked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint booking_records_status_check check (status = any (array['redirected','pending','confirmed','cancelled','failed','unknown'])),
  constraint booking_records_total_amount_check check (total_amount is null or total_amount >= 0)
);

alter table travel_private.customer_profiles enable row level security;
alter table travel_private.traveler_profiles enable row level security;
alter table travel_private.searches enable row level security;
alter table travel_private.partner_clickouts enable row level security;
alter table travel_private.booking_records enable row level security;

revoke all on all tables in schema travel_private from public, anon, authenticated;
grant select, insert, update, delete on all tables in schema travel_private to service_role;
alter default privileges in schema travel_private revoke all on tables from public, anon, authenticated;
alter default privileges in schema travel_private grant select, insert, update, delete on tables to service_role;

comment on schema travel_private is 'Private server-only schema for PrimeWebs Travel customer, search, affiliate and booking metadata.';
comment on table travel_private.customer_profiles is 'Minimal contact profile for guests now and authenticated customers later. Do not store passport or payment details.';
comment on table travel_private.traveler_profiles is 'Names and traveller category only. Passport, identity document and payment data remain with the booking provider.';
comment on table travel_private.searches is 'Normalized travel search history. Contains no passport or payment data.';
comment on table travel_private.partner_clickouts is 'Affiliate/partner outbound click attribution; not a booking confirmation.';
comment on table travel_private.booking_records is 'Partner booking metadata only. A redirected click is not a confirmed booking.';
),
  constraint searches_via_iata_check check (via_iata is null or via_iata ~ '^[A-Z]{3}
  constraint searches_return_after_departure check (return_date is null or return_date >= departure_date)
);

create table if not exists travel_private.partner_clickouts (
  id uuid primary key default gen_random_uuid(),
  search_id uuid references travel_private.searches(id) on delete set null,
  partner text not null,
  product_type text not null,
  click_reference text unique,
  clicked_at timestamptz not null default now(),
  attribution jsonb not null default '{}'::jsonb,
  constraint partner_clickouts_product_type_check check (product_type = any (array['flight','hotel','package']))
);

create table if not exists travel_private.booking_records (
  id uuid primary key default gen_random_uuid(),
  customer_profile_id uuid references travel_private.customer_profiles(id) on delete set null,
  search_id uuid references travel_private.searches(id) on delete set null,
  partner text not null,
  partner_booking_reference text,
  status text not null default 'redirected',
  total_amount numeric,
  currency char(3),
  booked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint booking_records_status_check check (status = any (array['redirected','pending','confirmed','cancelled','failed','unknown'])),
  constraint booking_records_total_amount_check check (total_amount is null or total_amount >= 0)
);

alter table travel_private.customer_profiles enable row level security;
alter table travel_private.traveler_profiles enable row level security;
alter table travel_private.searches enable row level security;
alter table travel_private.partner_clickouts enable row level security;
alter table travel_private.booking_records enable row level security;

revoke all on all tables in schema travel_private from public, anon, authenticated;
grant select, insert, update, delete on all tables in schema travel_private to service_role;
alter default privileges in schema travel_private revoke all on tables from public, anon, authenticated;
alter default privileges in schema travel_private grant select, insert, update, delete on tables to service_role;

comment on schema travel_private is 'Private server-only schema for PrimeWebs Travel customer, search, affiliate and booking metadata.';
comment on table travel_private.customer_profiles is 'Minimal contact profile for guests now and authenticated customers later. Do not store passport or payment details.';
comment on table travel_private.traveler_profiles is 'Names and traveller category only. Passport, identity document and payment data remain with the booking provider.';
comment on table travel_private.searches is 'Normalized travel search history. Contains no passport or payment data.';
comment on table travel_private.partner_clickouts is 'Affiliate/partner outbound click attribution; not a booking confirmation.';
comment on table travel_private.booking_records is 'Partner booking metadata only. A redirected click is not a confirmed booking.';
),
  constraint searches_return_after_departure check (return_date is null or return_date >= departure_date)
);

create table if not exists travel_private.partner_clickouts (
  id uuid primary key default gen_random_uuid(),
  search_id uuid references travel_private.searches(id) on delete set null,
  partner text not null,
  product_type text not null,
  click_reference text unique,
  clicked_at timestamptz not null default now(),
  attribution jsonb not null default '{}'::jsonb,
  constraint partner_clickouts_product_type_check check (product_type = any (array['flight','hotel','package']))
);

create table if not exists travel_private.booking_records (
  id uuid primary key default gen_random_uuid(),
  customer_profile_id uuid references travel_private.customer_profiles(id) on delete set null,
  search_id uuid references travel_private.searches(id) on delete set null,
  partner text not null,
  partner_booking_reference text,
  status text not null default 'redirected',
  total_amount numeric,
  currency char(3),
  booked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint booking_records_status_check check (status = any (array['redirected','pending','confirmed','cancelled','failed','unknown'])),
  constraint booking_records_total_amount_check check (total_amount is null or total_amount >= 0)
);

alter table travel_private.customer_profiles enable row level security;
alter table travel_private.traveler_profiles enable row level security;
alter table travel_private.searches enable row level security;
alter table travel_private.partner_clickouts enable row level security;
alter table travel_private.booking_records enable row level security;

revoke all on all tables in schema travel_private from public, anon, authenticated;
grant select, insert, update, delete on all tables in schema travel_private to service_role;
alter default privileges in schema travel_private revoke all on tables from public, anon, authenticated;
alter default privileges in schema travel_private grant select, insert, update, delete on tables to service_role;

comment on schema travel_private is 'Private server-only schema for PrimeWebs Travel customer, search, affiliate and booking metadata.';
comment on table travel_private.customer_profiles is 'Minimal contact profile for guests now and authenticated customers later. Do not store passport or payment details.';
comment on table travel_private.traveler_profiles is 'Names and traveller category only. Passport, identity document and payment data remain with the booking provider.';
comment on table travel_private.searches is 'Normalized travel search history. Contains no passport or payment data.';
comment on table travel_private.partner_clickouts is 'Affiliate/partner outbound click attribution; not a booking confirmation.';
comment on table travel_private.booking_records is 'Partner booking metadata only. A redirected click is not a confirmed booking.';
