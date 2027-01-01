-- V3.8: Add planned local services, leave all new prices unknown.
-- The old allowed values remain valid; no customer or existing financial data is changed.
begin;
alter table public.excursion_prices drop constraint excursion_prices_tour_id_check;
alter table public.excursion_prices add constraint excursion_prices_tour_id_check
check(tour_id in ('orange','dolphin','safari','louxor','caire','prive','mahmya','giftun','abu','ozirea','speedboat','quad','buggy','montgolfiere','ville','spa','taxi','arrivee'));
insert into public.excursion_prices(tour_id,unit)
values ('ville','group'),('spa','person'),('taxi','group') on conflict(tour_id) do nothing;
insert into public.excursion_costs(tour_id,cost_unit,benchmark_unit)
select tour_id,unit,unit from public.excursion_prices where tour_id in ('ville','spa','taxi')
on conflict(tour_id) do nothing;
insert into public.excursion_checks(tour_id)
select tour_id from public.excursion_prices where tour_id in ('ville','spa','taxi')
on conflict(tour_id) do nothing;
commit;
