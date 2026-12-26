-- Run in the Supabase SQL editor. All access goes through the Vercel server.
create table if not exists public.travel_requests (
 id uuid primary key default gen_random_uuid(),
 created_at timestamptz not null default now(),
 name text not null,
 email text not null default '',
 phone text not null default '',
 hotel text not null default '',
 arrival date not null,
 departure date not null check (departure > arrival),
 adults integer not null check (adults between 1 and 40),
 children integer not null default 0 check (children between 0 and 30),
 style text not null default 'Petit groupe',
 notes text not null default '',
 tours jsonb not null check (jsonb_typeof(tours) = 'array'),
 schedule jsonb not null default '{}',
 status text not null default 'Nouvelle' check (status in ('Nouvelle','Proposition envoyée','Confirmée','Terminée','Annulée')),
 amount numeric(12,2),
 owner text not null default '',
 consent boolean not null default false
);
alter table public.travel_requests enable row level security;
revoke all on public.travel_requests from anon, authenticated;
grant select,insert,update on public.travel_requests to service_role;

-- V2: private field operations, published excursion prices and independent access roles.
alter table public.travel_requests add column if not exists hotel_room text not null default '' check (char_length(hotel_room)<=30);
create table if not exists public.excursion_prices (
 tour_id text primary key check(tour_id in ('orange','dolphin','safari','louxor','caire','prive','mahmya','giftun','abu','ozirea','speedboat','quad','buggy','montgolfiere','arrivee')),
 amount numeric(10,2) check(amount is null or (amount>0 and amount<=100000)),
 unit text not null default 'person' check(unit in ('person','group')),
 updated_at timestamptz not null default now(),
 updated_by text not null default ''
);
insert into public.excursion_prices(tour_id,unit) values
 ('orange','person'),('dolphin','person'),('safari','person'),('louxor','person'),('caire','person'),
 ('prive','group'),('mahmya','person'),('giftun','person'),('abu','person'),('ozirea','person'),('speedboat','group'),
 ('quad','person'),('buggy','group'),('montgolfiere','person'),('arrivee','group')
 on conflict(tour_id) do nothing;
create table if not exists public.team_access (
 role text primary key check(role in ('owner','field')),
 token_hash text not null unique check(token_hash ~ '^[0-9a-f]{64}$'),
 enabled boolean not null default true
);
create table if not exists public.hp_settings (
 id integer primary key check(id=1),
 accepting_requests boolean not null default false
);
insert into public.hp_settings(id) values(1) on conflict(id) do nothing;
alter table public.excursion_prices enable row level security;
alter table public.team_access enable row level security;
alter table public.hp_settings enable row level security;
revoke all on public.excursion_prices, public.team_access, public.hp_settings from anon, authenticated;
grant select,update on public.excursion_prices, public.hp_settings to service_role;
grant select on public.team_access to service_role;
-- V2.3: owner-only direct supplier and comparison data; no anonymous access.
create table if not exists public.excursion_costs (
 tour_id text primary key references public.excursion_prices(tour_id) on delete cascade,
 supplier_amount numeric(12,2) check(supplier_amount is null or supplier_amount between 0 and 10000000),
 supplier_currency text not null default 'EUR' check(supplier_currency in ('EUR','EGP','USD')),
 fx_units_per_eur numeric(12,6) check(fx_units_per_eur is null or fx_units_per_eur between 0.000001 and 100000),
 cost_unit text not null default 'person' check(cost_unit in ('person','group')),
 additional_eur numeric(10,2) not null default 0 check(additional_eur between 0 and 100000),
 benchmark_eur numeric(10,2) check(benchmark_eur is null or benchmark_eur between 0.01 and 100000),
 benchmark_unit text not null default 'unknown' check(benchmark_unit in ('person','group','unknown')),
 benchmark_name text not null default '' check(char_length(benchmark_name)<=120),
 benchmark_url text not null default '' check(char_length(benchmark_url)<=800),
 benchmark_date date,
 benchmark_note text not null default '' check(char_length(benchmark_note)<=500),
 updated_at timestamptz not null default now()
);
insert into public.excursion_costs(tour_id,cost_unit,benchmark_unit)
select tour_id,unit,unit from public.excursion_prices on conflict(tour_id) do nothing;
alter table public.excursion_costs enable row level security;
revoke all on public.excursion_costs from public,anon,authenticated,service_role;
grant select,update on public.excursion_costs to service_role;
alter table public.travel_requests add column if not exists direct_cost_eur numeric(12,2) check(direct_cost_eur is null or direct_cost_eur between 0 and 1000000);
