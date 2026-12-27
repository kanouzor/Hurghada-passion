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
