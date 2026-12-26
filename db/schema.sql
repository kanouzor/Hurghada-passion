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
