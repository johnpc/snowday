-- Remote/distance-learning days are a third outcome: buildings closed, instruction continues online.
alter table public.school_days drop constraint school_days_decision_check;
alter table public.school_days add constraint school_days_decision_check
  check (decision in ('open', 'closed', 'delayed', 'early_dismissal', 'remote', 'unknown'));

drop view public.history_coverage;
create view public.history_coverage with (security_invoker = true) as
select district_slug,
       (extract(year from day) - case when extract(month from day) < 7 then 1 else 0 end)::int as season_start,
       count(*)::int as school_days,
       count(*) filter (where decision = 'closed')::int as closed,
       count(*) filter (where decision = 'delayed')::int as delayed,
       count(*) filter (where decision = 'early_dismissal')::int as early_dismissal,
       count(*) filter (where decision = 'remote')::int as remote,
       count(*) filter (where decision = 'unknown')::int as unknown
from public.school_days
group by district_slug, season_start;
grant select on public.history_coverage to anon, authenticated;
