# Tecumseh Public Schools (Lenawee Co., MI) weather decisions — research notes (INTERIM)

Status: INTERIM (written at coordinator's request while Wayback sweeps are still running). Will be overwritten.

## What worked

- **Wayback CDX API** works via curl; snapshot fetch with `web.archive.org/web/<ts>id_/<url>`. Heavy parallel use triggers HTTP 429 ("suspected abusive bot traffic") — throttled to one sequential chain with 3 s sleeps.
- **WTOL (wtol.com/closings)**: server-rendered `closings__item` list in 2019-2023 captures; Tecumseh appears as "Tecumseh". Captures only from 2019; 2024+ captures are JS shells (no list). Hits: 2022-01-03, 2022-02-02, 2023-01-25.
- **13abc (13abc.com/weather/closings)**: 2020-2022 captures embed a JSON feed with `county:"Lenawee"`, `name:"TECUMSEH"`, `status:"Closed Tuesday"` etc. Hits: 2021-02-16, 2022-02-02/03. Older `13abc.com/closings` and `gsync.gray.tv` iframe captures are JS-only (useless).
- **Daily Telegram (lenconnect.com)**: homepage snapshots on storm days list closing headlines; article pages fetch fine via Wayback (live site returns 402 paywall). Gave 2015-02-02, 2019-01-28, 2019-01-30/31, 2023-02-22/23, 2025-01-21.
- **Tecumseh Herald (tecumsehherald.com)** homepage snapshots mention TPS closings/delays in news blurbs (gave 2015-02-02 closure + 2015-02-04 two-hour delay). Full winter sweep (663 daily captures) in progress.
- **Google News RSS** (`news.google.com/rss/search?q=`) is the only search engine that returns usable results from curl; links are obfuscated but resolvable via the `batchexecute` "garturlreq" trick. `after:/before:` operators are not honored.

## What did not work

- WDIV clickondetroit.com/weather/closings: 2014-15 captures contain only a ~50-institution ticker JSON, Metro Detroit only, no Lenawee.
- WXYZ school-closings page: JS-rendered in all captures.
- Fox2/WLNS/WILX: no useful captures / out of market.
- Bing and DuckDuckGo via curl/WebFetch: blocked or query collapsed to "Tecumseh" (Shawnee chief results).
- District site tps.k12.mi.us: homepage snapshots carry no closing banners; a "TPS Winter Weather Plan" news post exists but the live site is behind a JS challenge; board-minutes PDFs not in Wayback.
- WLEN radio homepage snapshots: no school closing text.
- MLive "Jackson-area school closings" lists include some Lenawee districts (Addison, Hudson, Onsted, LISD) but not Tecumseh on the dates checked (2024-01-23, 2024-12-12, 2025-01-21, 2025-12-02, 2026-01-15/21/22).

## Coverage so far (see seasonCoverage in JSON)

No season is day-level complete. Entries per season: 2014-15: 2, 2018-19: 3, 2020-21: 1, 2021-22: 3, 2022-23: 3, 2024-25: 1; others 0.

## Still running

- Sequential Wayback chain: article retries (MLive 2026 waivers article, 2019/2021/2025 Daily Telegram pieces) → Tecumseh Herald homepage sweep (655 captures) → Daily Telegram homepage sweep 2014-2020 (842 captures).
