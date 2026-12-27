-- V2.7: private, two-person offer preparation. No effect on booking activation.
create table if not exists public.excursion_checks (
 tour_id text primary key references public.excursion_prices(tour_id) on delete cascade,
 availability text not null default 'pending' check(availability in ('pending','available','unavailable')),
 schedule_info text not null default '' check(char_length(schedule_info)<=500),
 inclusions text not null default '' check(char_length(inclusions)<=1000),
 conditions text not null default '' check(char_length(conditions)<=800),
 price_confirmed boolean not null default false,
 checked_amount numeric(10,2) check(checked_amount is null or (checked_amount>0 and checked_amount<=100000)),
 checked_unit text check(checked_unit in ('person','group')),
 verified_at timestamptz,
 verified_by text check(verified_by in ('field','owner')),
 approved_at timestamptz,
 review_note text not null default '' check(char_length(review_note)<=600),
 revision integer not null default 0 check(revision>=0),
 updated_at timestamptz not null default now(),
 check (not price_confirmed or checked_unit is not null)
);
insert into public.excursion_checks(tour_id) select tour_id from public.excursion_prices
on conflict(tour_id) do nothing;
alter table public.excursion_checks enable row level security;
revoke all on public.excursion_checks from public,anon,authenticated,service_role;
grant select,update on public.excursion_checks to service_role;
