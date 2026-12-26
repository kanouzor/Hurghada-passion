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
