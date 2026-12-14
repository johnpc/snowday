// One-off: sweep Tecumseh Public Schools' Apptegy live feed (what the district mirrors to Facebook/X) for
// closure/delay/remote posts. Usage: node scripts/history/sweep-tps-livefeed.mjs  → /tmp/tps-livefeed-raw.json
// Year for each post is resolved afterwards from the weekday in the text + the relative post age (see decisions.json notes).
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/151.0 Safari/537.36";
const browser = await chromium.launch();
const ctx = await browser.newContext({ userAgent: UA });
const page = await ctx.newPage();
await page.route("**/*.{png,jpg,jpeg,gif,webp,woff,woff2,mp4}", (r) => r.abort());
async function load(url, settle = 5000) {
  try {
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 });
  } catch (e) {
    console.error("goto", url, e.message.split("\n")[0]);
  }
  await page.waitForTimeout(settle);
}
const posts = [];
let lastPage = 33;
for (let p = 1; p <= lastPage; p++) {
  await load(`https://www.tps.k12.mi.us/live-feed?page_no=${p}`);
  const items = await page.evaluate(() => {
    const out = [];
    const anchors = [...document.querySelectorAll("a[href*='/live_feeds/']")];
    const seen = new Set();
    for (const a of anchors) {
      const id = (a.getAttribute("href").match(/live_feeds\/(\d+)/) || [])[1];
      if (!id || seen.has(id)) continue;
      seen.add(id);
      const card = a.closest("article, li, section, div[class*='feed'], div[class*='card']") || a;
      out.push({ id, text: card.innerText.replace(/\s+/g, " ").trim().slice(0, 1200) });
    }
    if (!out.length) {
      // fall back: split body text into cards by the "AGO," author line
      const body = document.body.innerText;
      const chunks = body.split(/\n(?=.*\bAGO\b)/);
      for (const c of chunks) out.push({ id: null, text: c.replace(/\s+/g, " ").trim().slice(0, 1200) });
    }
    const pages = [...document.querySelectorAll("a[href*='page_no=']")]
      .map((a) => Number((a.getAttribute("href").match(/page_no=(\d+)/) || [])[1]))
      .filter(Boolean);
    return { out, maxPage: Math.max(0, ...pages) };
  });
  if (items.maxPage > lastPage) lastPage = items.maxPage;
  for (const it of items.out) posts.push({ page: p, ...it });
  console.error(`page ${p}/${lastPage}: ${items.out.length} posts (total ${posts.length})`);
}
writeFileSync("/tmp/tps-livefeed-raw.json", JSON.stringify(posts, null, 1));
const KEY =
  /\b(closed|closing|no school|snow day|delay|delayed|cancel|cancelled|canceled|inclement|wind chill|cold|ice|icy|2[- ]hour|two[- ]hour|remote learning day|virtual day|e-learning|weather)\b/i;
const hits = posts.filter((p) => p.id && KEY.test(p.text));
console.error(`keyword hits: ${hits.length}`);
for (const h of hits) {
  await load(`https://www.tps.k12.mi.us/live_feeds/${h.id}`, 4000);
  const detail = await page.evaluate(() => {
    const t = document.querySelector("time");
    const dt = t?.getAttribute("datetime") || null;
    const text = document.body.innerText.replace(/\s+/g, " ");
    const m = text.match(/\b(January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2},? \d{4}\b/);
    return { datetime: dt, dateText: m ? m[0] : null, timeText: t?.textContent.trim() || null, body: text.slice(0, 1500) };
  });
  Object.assign(h, detail);
  console.error(`  ${h.id} ${h.datetime || h.dateText || h.timeText || "?"} :: ${h.text.slice(0, 90)}`);
}
writeFileSync("/tmp/tps-livefeed-hits.json", JSON.stringify(hits, null, 1));
await browser.close();
console.log(JSON.stringify({ posts: posts.length, hits: hits.length, lastPage }));
