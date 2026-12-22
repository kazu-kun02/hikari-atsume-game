-- Run this in Supabase Dashboard > SQL Editor.
-- Public, anonymous casual leaderboard. Client scores/player IDs can be spoofed.
create table if not exists public.hikari_leaderboard (
  id bigint generated always as identity primary key,
  player_id uuid,
  nickname text not null,
  score numeric(400, 0) not null,
  created_at timestamptz not null default now(),
  constraint hikari_leaderboard_nickname_length
    check (char_length(btrim(nickname)) between 1 and 20),
  constraint hikari_leaderboard_nickname_trimmed
    check (nickname = btrim(nickname)),
  constraint hikari_leaderboard_nickname_no_controls
    check (nickname !~ '[[:cntrl:]]'),
  constraint hikari_leaderboard_score_range
    check (score >= 0 and score < 1e309::numeric)
);

-- Migrate an existing leaderboard while retaining its current rows.
alter table public.hikari_leaderboard
  add column if not exists player_id uuid;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'hikari_leaderboard_player_id_key'
      and conrelid = 'public.hikari_leaderboard'::regclass
  ) then
    alter table public.hikari_leaderboard
      add constraint hikari_leaderboard_player_id_key unique (player_id);
  end if;
end
$$;

create index if not exists hikari_leaderboard_score_order_idx
  on public.hikari_leaderboard (score desc, created_at asc);

alter table public.hikari_leaderboard enable row level security;

grant select, insert, update on public.hikari_leaderboard to anon;
grant usage, select on sequence public.hikari_leaderboard_id_seq to anon;

drop policy if exists "Anyone can read the leaderboard"
  on public.hikari_leaderboard;
create policy "Anyone can read the leaderboard"
  on public.hikari_leaderboard
  for select
  to anon
  using (true);

drop policy if exists "Anyone can submit a valid score"
  on public.hikari_leaderboard;
create policy "Anyone can submit a valid score"
  on public.hikari_leaderboard
  for insert
  to anon
  with check (
    player_id is not null
    and char_length(btrim(nickname)) between 1 and 20
    and nickname = btrim(nickname)
    and nickname !~ '[[:cntrl:]]'
    and score >= 0
    and score < 1e309::numeric
  );

drop policy if exists "Anyone can update a valid leaderboard entry"
  on public.hikari_leaderboard;
create policy "Anyone can update a valid leaderboard entry"
  on public.hikari_leaderboard
  for update
  to anon
  using (player_id is not null)
  with check (
    player_id is not null
    and char_length(btrim(nickname)) between 1 and 20
    and nickname = btrim(nickname)
    and nickname !~ '[[:cntrl:]]'
    and score >= 0
    and score < 1e309::numeric
  );
