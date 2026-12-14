# ❄️ Snow Day Calculator

**https://snowday.jpc.io** — snow day probability for a school district, with every input, weight and
arithmetic step printed on the page. Defaults to Tecumseh Public Schools (MI); works for any US ZIP.

Built on **AWS Amplify Gen 3** (Next.js 16 adapter + managed Postgres backend) with live **National Weather
Service** data and a per-district history of what the superintendent actually decided.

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

## Twin days

Under the receipt, the page looks up the same five inputs against every past school morning in the
district's history (12 winters for Tecumseh) and shows the eight nearest: what the weather was, what the
district did, and a link to the announcement. The observed closure rate among the twins sits beside the
model's number. Matching is a weighted Euclidean distance computed in Postgres (`public.twin_days`), and
the formula is printed on the page.

History pipeline (`scripts/history/`):

```bash
node scripts/history/fetch.mjs tecumseh-mi     # GHCN-Daily (NCEI), IEM VTEC archive, IEM ASOS hourly → data/raw/ (gitignored)
node scripts/history/build.mjs tecumseh-mi --out migrations/<timestamp>_seed_tecumseh.sql   # one upsert row per school day
```

Per-day features: snowfall in the 24 h ending at the 8 AM co-op observation (station USC00208080 Tecumseh,
gap-filled from USC00200032 Adrian), snow depth, previous afternoon's high, coldest airport feels-like
temperature 4 to 9 AM (KADG), and the strongest archived NWS winter product overlapping 6 PM to 9 AM
(zone MIZ082). Decisions come from `src/history/<district>/decisions.json`, each with a source URL;
seasons without a collected record are stored as `unknown`, not `open`.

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

`amplify.jsonc` holds the build config and the `backend` block. Schema lives in `migrations/` (tables,
RLS, grants, the `twin_days` function, and the generated history seed). Route handlers under `src/app/api/`
proxy NWS and the ZIP geocoder (`api.zippopotam.us`), and `/api/twins` queries the backend server-side.

Local loop: `aws amplifygen3 local run` (Finch) starts Postgres + the dev server; `local backend seed`
loads `seed.sql`; `local gen-types --output-file src/lib/database.types.ts` after schema changes.
`snowday.jpc.io` is a manual-DNS custom domain; its records live in the Cloudflare zone for jpc.io (DNS-only).
