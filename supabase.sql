-- Study kits database. Safe to paste and run as a whole in the Supabase SQL editor, again and again:
-- it creates what is missing and replaces the rules. Also needed, once, in the dashboard:
--   Authentication > Sign In / Providers > User Signups: "Confirm email" OFF
--   Authentication > URL Configuration: Site URL https://lakirajayamanne.github.io/git-gud/
--                                       Redirect URLs https://lakirajayamanne.github.io/git-gud/**

-- Mock scores: one row per finished mock. Everyone can read the leaderboard columns.
create table if not exists scores (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  kit text not null,
  name text not null check (char_length(name) between 1 and 24),
  full_len boolean not null,
  score numeric not null check (score between 0 and 50),
  n int not null,
  secs_left int not null,
  wrong jsonb not null default '[]',
  created_at timestamptz not null default now()
);
-- Scores are written by the marking server (supabase/functions/mock). Each mock paper carries a ticket,
-- and a ticket can become a score once.
alter table scores add column if not exists ticket text unique;
-- the difficulty the paper was set at, shown beside the score
alter table scores add column if not exists level text not null default 'normal';

-- One display name per account, unique whatever the capitals.
create table if not exists profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null check (char_length(name) between 2 and 24),
  created_at timestamptz not null default now()
);
create unique index if not exists profiles_name_key on profiles (lower(name));

-- What follows a person between devices: settings, activity log, review queue. Only they can read it.
create table if not exists user_state (
  id uuid primary key references auth.users on delete cascade,
  prefs jsonb not null default '{}',
  activity jsonb not null default '{}',
  due jsonb not null default '{}',
  share boolean not null default false,
  updated_at timestamptz not null default now()
);

-- "Report a problem with this question".
create table if not exists reports (
  id bigint generated always as identity primary key,
  kit text not null check (char_length(kit) <= 20),
  question text not null check (char_length(question) <= 600),
  note text not null default '' check (char_length(note) <= 500),
  created_at timestamptz not null default now()
);

-- Visitor counting: one row per browser per day per page. The id is a random one kept in that browser, not an
-- account, and nothing else about the visitor is stored. Nobody can read the rows through the site; the totals
-- per day and page are public through the view below.
create table if not exists visits (
  day date not null default (now() at time zone 'Europe/London')::date,
  visitor uuid not null,
  page text not null check (char_length(page) between 1 and 20),
  primary key (day, visitor, page)
);

alter table scores enable row level security;
alter table visits enable row level security;
alter table profiles enable row level security;
alter table user_state enable row level security;
alter table reports enable row level security;

drop policy if exists "anyone reads" on scores;
drop policy if exists "own inserts" on scores;
create policy "anyone reads" on scores for select using (true);
-- No insert rule: browsers cannot write scores. Only the marking server can, with the service key.
-- The list of questions someone got wrong is not public: only these columns can be read.
revoke select on scores from anon, authenticated;
grant select (id, kit, name, full_len, score, n, secs_left, level, created_at) on scores to anon, authenticated;

drop policy if exists "anyone reads names" on profiles;
drop policy if exists "own profile insert" on profiles;
create policy "anyone reads names" on profiles for select using (true);
create policy "own profile insert" on profiles for insert to authenticated with check (id = auth.uid());

drop policy if exists "own state" on user_state;
create policy "own state" on user_state for all to authenticated using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "anyone reports" on reports;
drop policy if exists "anyone reads reports" on reports;
create policy "anyone reports" on reports for insert with check (true);
create policy "anyone reads reports" on reports for select using (true);

drop policy if exists "anyone records a visit" on visits;
create policy "anyone records a visit" on visits for insert with check (true);
create or replace view visit_counts as select day, page, count(*) as visitors from visits group by day, page;
grant select on visit_counts to anon, authenticated;

-- People who tick "share my progress" can be read by name: for a tutor or a study partner.
create or replace view shared_scores as
  select s.name, s.kit, s.full_len, s.score, s.n, s.secs_left, s.wrong, s.created_at
  from scores s join user_state u on u.id = s.user_id where u.share;
create or replace view shared_state as
  select p.name, u.activity, u.due, u.updated_at
  from user_state u join profiles p on p.id = u.id where u.share;
grant select on shared_scores, shared_state to anon, authenticated;

-- Delete my account: removes the login and, through the cascades, the profile, state and scores.
create or replace function delete_me() returns void language sql security definer set search_path = ''
  as $$ delete from auth.users where id = auth.uid() $$;
revoke execute on function delete_me() from public, anon;
grant execute on function delete_me() to authenticated;

-- My files: each person's own course files (slides, lab sheets, past papers) in the private "sources" bucket,
-- under <their user id>/<kit>/<type>/<file name>. Owner-only, with no exceptions: nobody else can list, read,
-- move or delete them, and there is no way to share one. Lecture material belongs to the university, so the
-- site never passes a file from one student to another; only kits are shared.
-- ponytail: 10 MB a file here; the 50 MB a person limit is checked by the page only. Add a server-side quota
-- (a trigger summing storage.objects.metadata->>'size' per owner) when the bucket nears the free plan's 1 GB.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('sources', 'sources', false, 10485760, array['application/pdf','text/plain','image/png','image/jpeg',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists "own files: read" on storage.objects;
drop policy if exists "own files: add" on storage.objects;
drop policy if exists "own files: move" on storage.objects;
drop policy if exists "own files: remove" on storage.objects;
create policy "own files: read" on storage.objects for select to authenticated
  using (bucket_id = 'sources' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "own files: add" on storage.objects for insert to authenticated
  with check (bucket_id = 'sources' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "own files: move" on storage.objects for update to authenticated
  using (bucket_id = 'sources' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'sources' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "own files: remove" on storage.objects for delete to authenticated
  using (bucket_id = 'sources' and (storage.foldername(name))[1] = auth.uid()::text);
