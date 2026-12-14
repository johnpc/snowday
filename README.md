# ❄️ Snow Day Calculator

**https://snowday.jpc.io** — snow day probability for a school district, with every input, weight and
arithmetic step printed on the page. Defaults to Tecumseh Public Schools (MI); works for any US ZIP.

Built on **AWS Amplify Gen 3** (Next.js 16 adapter) with live **National Weather Service** data.

## What it does

1. Looks up the NWS forecast grid for the district (`/points/{lat},{lon}`), pulls the hourly
   gridpoint series (snowfall, ice, temperature, wind chill, wind gust, precip probability) and the
   active alerts for that point.
2. Picks the next three school days (weekends and common US breaks skipped; after 6 AM local the
   current day is considered decided).
3. For each school day, scores the **decision window** — 6 PM the evening before through 9 AM — with an
   additive log-odds model, and converts to a probability with the logistic function.
4. Prints the receipt: base rate, each factor's observed value, the exact formula, the points it
   contributed, the total, and the logistic conversion. Plus the hour-by-hour table and the three NWS
   URLs the numbers came from.

## The model

```
log-odds = ln(base / (1 - base))
         + snow        (base-cancelling slope × inches in window, capped at 2.5× threshold)
         + ice         (20 pts/in, cap 6)
         + wind chill  (0 at −10°F → 4.5 at −25°F, bus hours only)
         + alert       (strongest NWS winter product overlapping the window: 0.5 … 4.0)
         + timing      (share of snow after midnight × min(1, inches/2))
         − warm ground (prior-day high above 36°F, up to −1.5, only when snow is forecast)
         − wet snow    (−0.5 if snowing above 33°F)
         + wind        (+0.7 if gusts > 30 mph with ≥ 2 in)
         + calendar    (Friday +0.3, Monday +0.2)
         − budget      (4–5 snow days used −0.4, 6+ −1.0)
probability = 1 / (1 + e^(−log-odds)), displayed clamped to 1%–95%
```

Weights are hand-set from how southeast Michigan districts behave, not fitted. The three per-district
assumptions (coin-flip inches, base rate, snow days used) are sliders on the page and persist in the URL.

Source: `src/features/model/` (`factors.ts` is the whole weight table).

## Develop

```bash
npm ci
npm run dev                 # http://localhost:3000
npm run quality             # lint, prettier, tsc, vitest coverage (≥90%), next build
npm run e2e                 # Playwright against the dev server
BASE_URL=https://snowday.jpc.io npm run e2e   # against a live deployment
```

## Deploy (Amplify Gen 3, AWS profile `personal`)

```bash
npm run deploy:preview      # aws amplifygen3 deploy --app snowday
npm run deploy:prod         # aws amplifygen3 deploy --app snowday --env production
```

`amplify.jsonc` holds the build config. No backend/database: the two route handlers under
`src/app/api/` proxy NWS and the ZIP geocoder (`api.zippopotam.us`) with 10-minute / 24-hour revalidation.
`snowday.jpc.io` is a manual-DNS custom domain; its records live in the Cloudflare zone for jpc.io (DNS-only).
