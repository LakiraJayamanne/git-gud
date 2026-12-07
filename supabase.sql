-- Run once in the Supabase SQL editor. Also: Authentication > Sign In / Providers > Email > turn OFF "Confirm email".
create table scores (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  kit text not null,  -- which study kit, e.g. 'co2102'
  name text not null check (char_length(name) between 1 and 24),
  full_len boolean not null,
  score numeric not null check (score between 0 and 50),
  n int not null,
  secs_left int not null,
  wrong jsonb not null default '[]',
  created_at timestamptz not null default now()
);
alter table scores enable row level security;
create policy "anyone reads" on scores for select using (true);
create policy "own inserts" on scores for insert to authenticated with check (user_id = auth.uid());
