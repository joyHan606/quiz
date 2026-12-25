-- 상식 퀴즈 대결: 회원, 전적, 순위
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nickname text not null check (char_length(btrim(nickname)) between 1 and 8),
  ch smallint not null default 0 check (ch between 0 and 7),
  created_at timestamptz not null default now()
);

create table public.results (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  game_id text not null check (char_length(game_id) between 1 and 40),
  score int not null check (score between 0 and 3000),
  correct smallint not null check (correct between 0 and total),
  total smallint not null check (total between 1 and 20),
  place smallint not null check (place between 1 and players),
  players smallint not null check (players between 2 and 8),
  played_at timestamptz not null default now(),
  unique (user_id, game_id)
);

alter table public.profiles enable row level security;
alter table public.results enable row level security;

-- 표에는 본인 것만 보이고, 이메일은 어디에도 복사하지 않습니다
create policy "own profile read" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "own profile insert" on public.profiles for insert to authenticated with check (id = (select auth.uid()));
create policy "own profile update" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "own results read" on public.results for select to authenticated using (user_id = (select auth.uid()));
create policy "own results insert" on public.results for insert to authenticated with check (user_id = (select auth.uid()));

revoke all on public.profiles, public.results from anon, authenticated;
grant select, insert on public.profiles to authenticated;
grant update (nickname, ch) on public.profiles to authenticated;
grant select on public.results to authenticated;
grant insert (user_id, game_id, score, correct, total, place, players) on public.results to authenticated;

-- 순위표: 로그인한 회원에게 별명과 합계만 보여 줍니다
create function public.ranking()
returns table (pos bigint, nickname text, ch smallint, games bigint, wins bigint, points bigint, me boolean)
language sql stable security definer set search_path = '' as $$
  with t as (
    select p.id, p.nickname, p.ch, count(r.id) as games,
           count(r.id) filter (where r.place = 1) as wins, coalesce(sum(r.score), 0)::bigint as points
    from public.profiles p join public.results r on r.user_id = p.id
    group by p.id
  ), o as (select rank() over (order by t.wins desc, t.points desc) as pos, t.* from t)
  select o.pos, o.nickname, o.ch, o.games, o.wins, o.points, o.id = (select auth.uid())
  from o where o.pos <= 20 or o.id = (select auth.uid()) order by o.pos, o.nickname
$$;

-- 회원 탈퇴: 계정과 전적을 함께 지웁니다
create function public.delete_me() returns void
language sql security definer set search_path = '' as $$
  delete from auth.users where id = (select auth.uid())
$$;

revoke all on function public.ranking(), public.delete_me() from public, anon;
grant execute on function public.ranking(), public.delete_me() to authenticated;
