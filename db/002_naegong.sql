-- 내공: 한 판마다 참가 5점 + 나보다 순위가 낮은 사람 한 명당 10점 + 1등 10점. 0점으로 끝난 판은 없음.
-- 저장된 전적에서 계산하므로 이미 쌓인 전적에도 똑같이 적용되고, 내려가지 않습니다.
-- 처음 만든 ranking()은 지우지 않고 둡니다. 게임은 이 함수만 부릅니다.
create function public.naegong_ranking()
returns table (pos bigint, nickname text, ch smallint, games bigint, wins bigint, points bigint, me boolean, qi bigint)
language sql stable security definer set search_path = '' as $$
  with t as (
    select p.id, p.nickname, p.ch, count(r.id) as games,
           count(r.id) filter (where r.place = 1 and r.score > 0) as wins, coalesce(sum(r.score), 0)::bigint as points,
           coalesce(sum(case when r.score > 0 then 5 + (r.players - r.place) * 10 + case when r.place = 1 then 10 else 0 end else 0 end), 0)::bigint as qi
    from public.profiles p join public.results r on r.user_id = p.id
    group by p.id
  ), o as (select rank() over (order by t.qi desc, t.points desc) as pos, t.* from t)
  select o.pos, o.nickname, o.ch, o.games, o.wins, o.points, o.id = (select auth.uid()), o.qi
  from o where o.pos <= 20 or o.id = (select auth.uid()) order by o.pos, o.nickname
$$;
revoke all on function public.naegong_ranking() from public, anon;
grant execute on function public.naegong_ranking() to authenticated;
