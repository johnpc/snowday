-- twin_days gains p_complete_only: restrict candidates to seasons where every school morning has a known
-- decision, so the neighbours' outcomes are an unbiased sample (partial seasons record closures only).
drop function public.twin_days(text, numeric, numeric, numeric, numeric, int, int, boolean);

create function public.twin_days(
  p_district text,
  p_snow_in numeric,
  p_alert_points numeric,
  p_min_wind_chill_f numeric,
  p_prior_high_f numeric,
  p_weekday int,
  p_limit int default 8,
  p_include_unknown boolean default false,
  p_complete_only boolean default false
)
returns table (
  day date, weekday smallint, snow_in numeric, snow_depth_in numeric, prior_high_f numeric, min_f numeric,
  min_wind_chill_f numeric, alert_event text, alert_points numeric, decision text, decision_reason text,
  decision_note text, decision_source text, decision_confidence text, distance numeric
)
language sql stable
set search_path = ''
as $$
  with complete_seasons as (
    select season_start from public.history_coverage
    where district_slug = p_district and school_days > 0 and unknown = 0
  )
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
    and (not p_complete_only or
         (extract(year from d.day) - case when extract(month from d.day) < 7 then 1 else 0 end)::int in (select season_start from complete_seasons))
  order by distance asc, d.day desc
  limit greatest(1, least(p_limit, 50))
$$;
grant execute on function public.twin_days(text, numeric, numeric, numeric, numeric, int, int, boolean, boolean) to anon, authenticated;
