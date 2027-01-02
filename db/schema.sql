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
 tour_id text primary key check(tour_id in ('orange','dolphin','safari','louxor','caire','prive','mahmya','giftun','abu','ozirea','speedboat','quad','buggy','montgolfiere','ville','spa','taxi','arrivee')),
 amount numeric(10,2) check(amount is null or (amount>0 and amount<=100000)),
 unit text not null default 'person' check(unit in ('person','group')),
 updated_at timestamptz not null default now(),
 updated_by text not null default ''
);
insert into public.excursion_prices(tour_id,unit) values
 ('orange','person'),('dolphin','person'),('safari','person'),('louxor','person'),('caire','person'),
 ('prive','group'),('mahmya','person'),('giftun','person'),('abu','person'),('ozirea','person'),('speedboat','group'),
 ('quad','person'),('buggy','group'),('montgolfiere','person'),('ville','group'),('spa','person'),('taxi','group'),('arrivee','group')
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
-- Private, expiring read-only itinerary snapshots. Only the server can access the table.
create table if not exists public.proposal_links (
 request_id uuid primary key references public.travel_requests(id) on delete cascade,
 token_hash text not null unique check(token_hash ~ '^[0-9a-f]{64}$'),
 payload jsonb not null check(jsonb_typeof(payload)='object'),
 created_at timestamptz not null default now(),
 expires_at timestamptz not null,
 revoked boolean not null default false
);
alter table public.proposal_links enable row level security;
revoke all on public.proposal_links from public,anon,authenticated,service_role;
grant select,insert,update on public.proposal_links to service_role;
-- Changes to customer-facing itinerary/price revoke the older snapshot automatically.
create or replace function public.revoke_changed_proposal() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
 if row(old.arrival,old.departure,old.adults,old.children,old.tours,old.schedule,old.style,old.amount)
    is distinct from row(new.arrival,new.departure,new.adults,new.children,new.tours,new.schedule,new.style,new.amount)
    or (new.status in ('Annulée','Terminée') and old.status is distinct from new.status) then
  update public.proposal_links set revoked=true where request_id=new.id and revoked=false;
 end if;
 return new;
end;
$$;
revoke all on function public.revoke_changed_proposal() from public,anon,authenticated;
grant execute on function public.revoke_changed_proposal() to service_role;
drop trigger if exists revoke_changed_proposal on public.travel_requests;
create trigger revoke_changed_proposal after update on public.travel_requests
 for each row execute function public.revoke_changed_proposal();
-- Owner-only social content drafts; dates are planning dates, not scheduled publication.
create table if not exists public.marketing_drafts (
 id uuid primary key default gen_random_uuid(),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 title text not null check(char_length(title) between 2 and 120),
 platform text not null check(platform in ('instagram','facebook','story','reel')),
 language text not null check(language in ('fr','en')),
 theme text not null default 'custom' check(char_length(theme)<=60),
 caption text not null check(char_length(caption) between 1 and 4000),
 visual_brief text not null default '' check(char_length(visual_brief)<=1500),
 planned_date date,
 status text not null default 'draft' check(status in ('draft','ready','published','archived'))
);
alter table public.marketing_drafts enable row level security;
revoke all on public.marketing_drafts from public,anon,authenticated,service_role;
grant select,insert,update on public.marketing_drafts to service_role;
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
-- V4.1: private operational rendezvous, stored on the existing protected request.
alter table public.travel_requests add column if not exists meeting_details jsonb not null default '{}'::jsonb
  check (jsonb_typeof(meeting_details)='object' and octet_length(meeting_details::text)<=60000);

-- All writes are atomic and compare the revision of the individual appointment. 
-- This RPC is security invoker, accessible exclusively to the server's service role.
create or replace function public.hp_save_meeting(p_request_id uuid,p_event text,p_day date,p_revision integer,p_details jsonb)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare
 r public.travel_requests%rowtype;
 old_detail jsonb;
 event_day text;
 tour text;
 clean jsonb;
begin
 if p_event is null or p_event !~ '^(arrival|departure|tour:(orange|dolphin|safari|louxor|caire|prive|mahmya|giftun|abu|ozirea|speedboat|quad|buggy|montgolfiere|ville|spa|taxi|arrivee))$' or p_revision is null or p_revision<0 or p_day is null then
  return jsonb_build_object('error','invalid_meeting');
 end if;
 if p_details is null or jsonb_typeof(p_details) is distinct from 'object' then return jsonb_build_object('error','invalid_meeting'); end if;
 if not (p_details ?& array['meeting_time','meeting_point','flight_number','flight_time','instructions','confirmed']) or
    (select count(*) from jsonb_object_keys(p_details))<>6 or
    jsonb_typeof(p_details->'confirmed') is distinct from 'boolean' or
    exists(select 1 from jsonb_each(p_details) where key<>'confirmed' and jsonb_typeof(value) is distinct from 'string') or
    char_length(p_details->>'meeting_point')>180 or char_length(p_details->>'instructions')>400 or
    char_length(p_details->>'flight_number')>24 or
    ((p_details->>'meeting_time')<>'' and (p_details->>'meeting_time') !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$') or
    ((p_details->>'flight_time')<>'' and (p_details->>'flight_time') !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$') or
    (p_event like 'tour:%' and ((p_details->>'flight_number')<>'' or (p_details->>'flight_time')<>'')) or
    ((p_details->>'confirmed')='true' and ((p_details->>'meeting_time')='' or btrim(p_details->>'meeting_point')='')) then
  return jsonb_build_object('error','invalid_meeting');
 end if;
 select * into r from public.travel_requests where id=p_request_id for update;
 if not found then return jsonb_build_object('error','not_found'); end if;
 if r.status<>'Confirmée' then return jsonb_build_object('error','meeting_conflict'); end if;
 if p_event='arrival' then event_day:=r.arrival::text;
 elsif p_event='departure' then event_day:=r.departure::text;
 else
  tour:=substring(p_event from 6);
  if not (r.tours ? tour) then return jsonb_build_object('error','meeting_conflict'); end if;
  event_day:=r.schedule->>tour;
  if tour='arrivee' and event_day=r.arrival::text then return jsonb_build_object('error','meeting_conflict'); end if;
 end if;
 if event_day is distinct from p_day::text or p_day<r.arrival or p_day>r.departure then return jsonb_build_object('error','meeting_conflict'); end if;
 old_detail:=r.meeting_details->p_event;
 if coalesce((old_detail->>'revision')::int,0)<>p_revision then return jsonb_build_object('error','meeting_conflict'); end if;
 clean:=p_details||jsonb_build_object('day',p_day::text,'revision',p_revision+1,'needs_review',false);
 update public.travel_requests set meeting_details=jsonb_set(r.meeting_details,array[p_event],clean,true) where id=p_request_id
 returning meeting_details into r.meeting_details;
 return jsonb_build_object('meetings',r.meeting_details);
end;
$$;
revoke all on function public.hp_save_meeting(uuid,text,date,integer,jsonb) from public,anon,authenticated,service_role;
grant execute on function public.hp_save_meeting(uuid,text,date,integer,jsonb) to service_role;

-- Any change to the relevant itinerary invalidates the appointment, not the original notes.
-- A stale appointment is never treated as confirmed even if the old date is later restored.
create or replace function public.hp_invalidate_meetings() returns trigger
language plpgsql security invoker set search_path='' as $$
declare k text; v jsonb; tour text; changed boolean;
begin
 for k,v in select key,value from jsonb_each(old.meeting_details) loop
  changed:=new.status<>'Confirmée' or old.hotel is distinct from new.hotel;
  if k='arrival' then
   changed:=changed or old.arrival is distinct from new.arrival or (old.tours ? 'arrivee') is distinct from (new.tours ? 'arrivee') or (old.schedule->>'arrivee') is distinct from (new.schedule->>'arrivee');
  elsif k='departure' then
   changed:=changed or old.departure is distinct from new.departure;
  elsif k like 'tour:%' then
   tour:=substring(k from 6);
   changed:=changed or not (new.tours ? tour) or (old.schedule->>tour) is distinct from (new.schedule->>tour) or (tour='arrivee' and old.arrival is distinct from new.arrival);
  end if;
  if changed and not coalesce((v->>'needs_review')::boolean,false) then
   new.meeting_details:=jsonb_set(new.meeting_details,array[k],v||jsonb_build_object('confirmed',false,'needs_review',true,'revision',coalesce((v->>'revision')::int,0)+1),true);
  end if;
 end loop;
 return new;
end;
$$;
revoke all on function public.hp_invalidate_meetings() from public,anon,authenticated;
grant execute on function public.hp_invalidate_meetings() to service_role;
create or replace trigger hp_invalidate_meetings before update of arrival,departure,tours,schedule,status,hotel on public.travel_requests
 for each row execute function public.hp_invalidate_meetings();
