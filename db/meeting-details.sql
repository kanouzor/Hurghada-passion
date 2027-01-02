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
