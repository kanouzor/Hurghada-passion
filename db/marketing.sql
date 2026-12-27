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
