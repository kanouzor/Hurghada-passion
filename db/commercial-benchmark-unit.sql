alter table public.excursion_costs drop constraint if exists excursion_costs_benchmark_unit_check;
alter table public.excursion_costs add constraint excursion_costs_benchmark_unit_check check (benchmark_unit in ('person','group','unknown'));
alter table public.excursion_costs alter column benchmark_unit set default 'unknown';
