-- Email sign-ups from the subscribe forms (the SubscribeForm block and the
-- form inside each app's control panel). Collect only: nothing is sent from
-- the site. Written only by the website's server code using the service-role
-- key; RLS is on with no policies, so the public (anon / authenticated) API can
-- neither read nor write this table.
create table public.subscribers (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  -- Stored lower-cased and trimmed, so one address is one row per list.
  email text not null check (email = lower(btrim(email)) and char_length(email) <= 254),
  -- What they signed up for, e.g. 'apps'.
  list text not null default 'apps',
  -- Page locale at sign-up, and where the form was (e.g. 'app:logo-wave', 'page:/en-US/apps').
  locale text not null,
  source text,
  unique (email, list)
);

create index subscribers_created_at_idx on public.subscribers (created_at desc);

alter table public.subscribers enable row level security;

revoke all on public.subscribers from anon, authenticated;
