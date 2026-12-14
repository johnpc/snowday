// Usage: node scripts/history/fetch.mjs tecumseh-mi
// Downloads GHCN-Daily, IEM VTEC and IEM ASOS raw data into data/raw/<slug>/ (gitignored, cached).
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { RAW_DIR, SOURCES, fetchText, seasons } from "./sources.mjs";

const slug = process.argv[2];
const src = SOURCES[slug];
if (!src) throw new Error(`unknown district ${slug}`);
const dir = fileURLToPath(new URL(`${slug}/`, RAW_DIR));
mkdirSync(dir, { recursive: true });
const today = new Date().toISOString().slice(0, 10);
const lastWinter = new Date().getUTCMonth() >= 6 ? new Date().getUTCFullYear() : new Date().getUTCFullYear() - 1;

async function save(name, url, force = false) {
  const path = `${dir}${name}`;
  if (existsSync(path) && !force) return console.log("cached", name);
  console.log("fetch ", name);
  writeFileSync(path, await fetchText(url));
}

for (const st of src.ghcn) {
  await save(
    `ghcn_${st}.json`,
    `https://www.ncei.noaa.gov/access/services/data/v1?dataset=daily-summaries&stations=${st}&startDate=${src.firstSeason}-10-01&endDate=${today}&dataTypes=SNOW,SNWD,TMAX,TMIN,PRCP,TOBS&format=json&units=standard&includeAttributes=false`,
    true,
  );
}
await save(
  `vtec_${src.ugc}.json`,
  `https://mesonet.agron.iastate.edu/json/vtec_events_byugc.py?ugc=${src.ugc}&sdate=${src.firstSeason}-10-01&edate=${today}`,
  true,
);
for (const y of seasons(src.firstSeason, lastWinter)) {
  const end = y + 1 === lastWinter + 1 ? today : `${y + 1}-04-15`;
  const url =
    `https://mesonet.agron.iastate.edu/cgi-bin/request/asos.py?station=${src.asos}&data=tmpf&data=feel&data=sknt&data=gust` +
    `&year1=${y}&month1=11&day1=1&year2=${end.slice(0, 4)}&month2=${Number(end.slice(5, 7))}&day2=${Number(end.slice(8, 10))}` +
    `&tz=${encodeURIComponent(src.timeZone)}&format=onlycomma&latlon=no&missing=M&trace=T&direct=no&report_type=3`;
  await save(`asos_${src.asos}_${y}.csv`, url, y === lastWinter);
}
console.log("done");
