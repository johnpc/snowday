# Tecumseh Public Schools (Lenawee Co., MI) — weather closing/delay research notes

Status: FINAL (Dec 13-14, 2026). Output: `/tmp/tecumseh-decisions.json` (19 dated entries, 1 season-total datum, per-season coverage).
Scope note from user mid-run: TPS posts closings to WTVG 13abc; pre-2019 seasons not needed. Effort was concentrated accordingly.

## Headline: no season is day-level complete

Every usable list-type source is archived only at sporadic moments (Wayback captures), not daily. `seasonCoverage[].dayLevel` is `false` for all 12 seasons: treat a missing date as UNKNOWN, never as "school was open". Entries per season: 2014-15: 2, 2018-19: 3, 2020-21: 2, 2021-22: 3, 2022-23: 4, 2023-24: 1, 2024-25: 4, others 0.

## Sources that worked (in order of value)

1. **WTVG 13abc closings JSON feed** — `https://www.13abc.com/pf/api/v3/content/fetch/gsync-closings?query={}&_website=wtvg`, ~890 Wayback captures Aug 2020 → Dec 2026; swept 432 winter-day captures. Oct 2020–Feb 2025 responses are full item lists (`county:"Lenawee"`, `name:"TECUMSEH"`, `status:"Closed Tuesday"`, posting timestamp); an empty list is a 307-byte body. From ~Mar 2025 Wayback holds only `{"totalResults":N}` (no names) → 2025-26 is a hard gap. Gave 2021-02-05, 2021-02-16, 2022-02-02/03, 2023-03-10, 2024-01-17, 2025-01-14 (low), 2025-02-13, plus negative evidence.
2. **13abc page captures** (`13abc.com/weather/closings`, 2020-2022) embed the same JSON server-side; 2024+ page captures are shells.
3. **WTOL** `wtol.com/closings` — server-rendered `closings__item` lists in 2019-2023 captures (Tecumseh listed as "Tecumseh"); 2024+ captures are JS shells. Gave 2022-01-03, 2022-02-02, 2023-01-25.
4. **Daily Telegram (lenconnect.com)** — article pages fetch fine from Wayback (live = HTTP 402 paywall). Gave 2015-02-02, 2019-01-28, 2019-01-30/31, 2023-02-22/23, 2025-01-21, 2025-01-22 (medium).
5. **Tecumseh Herald homepage snapshots** — news blurbs occasionally mention TPS decisions (2015-02-02 closure, 2015-02-04 two-hour delay). Swept 2014–Jan 2022 and Nov 2025–Mar 2026; see 2025-26 line below.
6. **MLive** — "Jackson-area school closings" lists include some Lenawee districts but never Tecumseh on the dates checked; the Feb 19, 2026 snow-day-waiver article gives the only 2025-26 datum (Tecumseh not among 16 waiver requesters as of Feb 11, 2026).
7. **Google News RSS** (`news.google.com/rss/search?q=`) was the only working search backend; article links resolved via the `batchexecute` "garturlreq" call. Its `after:/before:` operators were not honored.

## Dead ends

- WDIV `clickondetroit.com/weather/closings` (2014-15): only a ~50-entry Metro Detroit ticker JSON, no Lenawee. WXYZ school-closings page: JS-only in every capture. Fox2 / WLNS / WILX: no useful captures or out of market. Old 13abc `/closings` + `gsync.gray.tv` iframe (2015-2020): JS-only.
- District site `tps.k12.mi.us`: homepage snapshots carry no closing banners; "TPS Winter Weather Plan" post is behind a JS challenge live and not archived; board-minutes PDFs not in Wayback. No district Twitter handle found in Wayback.
- WLEN radio homepage: no school-closing text. Bing/DuckDuckGo via curl or WebFetch: blocked or query collapsed to the Shawnee chief.
- Wayback rate-limits concurrent fetching (HTTP 429 "suspected abusive bot traffic"); single-stream with ~1.5-3 s spacing was sustainable.

## 2025-26 specifically

WTVG feed = count-only; WTOL = shells; MLive Jackson lists exclude Tecumseh; Daily Telegram produced no 2025-26 closing article via Google News RSS. Tecumseh Herald Nov 2025–Mar 2026 homepage sweep: 150 daily captures swept, no closing/delay mention found (the Herald homepage rarely reports snow days). 2025-26 therefore has NO day-level entries; the only datum is the MLive waiver list (Tecumseh not a requester as of Feb 11, 2026).

## Caveats

- "Tecumseh Public Schools" also exists in Oklahoma (Oct 2025 threat closures there) — all entries here were verified as Lenawee County, MI.
- 2025-01-14 is flagged low confidence: it was the only closing in the entire WTVG feed that morning, so it may be a non-weather, district-specific closure.
- Working files (CDX indexes, snapshots, sweep logs) are under `/tmp/tec/` if re-verification is needed; the curated entry list is `/tmp/tec/build/entries.py` and `build.py` regenerates the JSON.
