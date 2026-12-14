-- Public, read-only reference data: one row per past school day per district, with the weather the
-- superintendent saw that morning and what the district decided. Loaded by scripts/history/build.mjs.

create table public.districts (
  slug       text primary key,
  name       text not null,
  state      text not null,
  time_zone  text not null,
  ghcn_stations text[] not null,
  asos_station  text not null,
  nws_zone      text not null
);

create table public.school_days (
  id                  bigint generated always as identity primary key,
  district_slug       text not null references public.districts(slug) on delete cascade,
  day                 date not null,
  weekday             smallint not null check (weekday between 0 and 6),
  snow_in             numeric,          -- GHCN SNOW: 24 h ending at the morning observation
  snow_depth_in       numeric,          -- GHCN SNWD
  prior_high_f        numeric,          -- GHCN TMAX for the 24 h ending that morning = previous afternoon's high
  min_f               numeric,          -- GHCN TMIN
  min_wind_chill_f    numeric,          -- ASOS feels-like minimum, 4 AM to 9 AM local
  alert_event         text,             -- strongest NWS winter product overlapping 6 PM → 9 AM
  alert_points        numeric not null default 0,
  decision            text not null check (decision in ('open', 'closed', 'delayed', 'early_dismissal', 'unknown')),
  decision_reason     text,
  decision_note       text,
  decision_source     text,
  decision_confidence text,
  unique (district_slug, day)
);

create index school_days_district_day_idx on public.school_days (district_slug, day desc);

alter table public.districts enable row level security;
alter table public.school_days enable row level security;

-- Everything here is public reference data (weather archives + published closure announcements): readable by anyone.
create policy "districts_public_read" on public.districts for select to anon, authenticated using (true);
create policy "school_days_public_read" on public.school_days for select to anon, authenticated using (true);
grant select on public.districts to anon, authenticated;
grant select on public.school_days to anon, authenticated;

-- Per-season coverage, so the UI can say how much history backs a match.
create view public.history_coverage with (security_invoker = true) as
select district_slug,
       (extract(year from day) - case when extract(month from day) < 7 then 1 else 0 end)::int as season_start,
       count(*)::int as school_days,
       count(*) filter (where decision = 'closed')::int as closed,
       count(*) filter (where decision = 'delayed')::int as delayed,
       count(*) filter (where decision = 'early_dismissal')::int as early_dismissal,
       count(*) filter (where decision = 'unknown')::int as unknown
from public.school_days
group by district_slug, season_start;
grant select on public.history_coverage to anon, authenticated;

-- Twin days: weighted Euclidean distance in standardized feature space. The weights and scales are the
-- whole "model" here and are repeated verbatim in the UI so a reader can check them.
create function public.twin_days(
  p_district text,
  p_snow_in numeric,
  p_alert_points numeric,
  p_min_wind_chill_f numeric,
  p_prior_high_f numeric,
  p_weekday int,
  p_limit int default 8,
  p_include_unknown boolean default false
)
returns table (
  day date, weekday smallint, snow_in numeric, snow_depth_in numeric, prior_high_f numeric, min_f numeric,
  min_wind_chill_f numeric, alert_event text, alert_points numeric, decision text, decision_reason text,
  decision_note text, decision_source text, decision_confidence text, distance numeric
)
language sql stable
set search_path = ''
as $$
  select d.day, d.weekday, d.snow_in, d.snow_depth_in, d.prior_high_f, d.min_f, d.min_wind_chill_f,
         d.alert_event, d.alert_points, d.decision, d.decision_reason, d.decision_note, d.decision_source,
         d.decision_confidence,
         round(sqrt(
           1.0 * power((coalesce(d.snow_in, 0) - p_snow_in) / 2.0, 2)
         + 0.8 * power((d.alert_points - p_alert_points) / 1.5, 2)
         + 0.6 * power((coalesce(d.min_wind_chill_f, d.min_f, 20) - p_min_wind_chill_f) / 10.0, 2)
         + 0.4 * power((coalesce(d.prior_high_f, 32) - p_prior_high_f) / 10.0, 2)
         + case when (d.weekday in (1, 5)) = (p_weekday in (1, 5)) then 0 else 0.3 end
         )::numeric, 3) as distance
  from public.school_days d
  where d.district_slug = p_district
    and d.snow_in is not null
    and (p_include_unknown or d.decision <> 'unknown')
  order by distance asc, d.day desc
  limit greatest(1, least(p_limit, 50))
$$;
grant execute on function public.twin_days(text, numeric, numeric, numeric, numeric, int, int, boolean) to anon, authenticated;

insert into public.districts (slug, name, state, time_zone, ghcn_stations, asos_station, nws_zone) values
  ('tecumseh-mi', 'Tecumseh Public Schools', 'MI', 'America/Detroit', array['USC00208080', 'USC00200032'], 'ADG', 'MIZ082');
