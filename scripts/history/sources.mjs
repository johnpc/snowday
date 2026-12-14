/** Per-district history sources. Station ids are GHCN-Daily (NCEI); asos is an IEM ASOS network id; ugc is the NWS zone. */
export const SOURCES = {
  "tecumseh-mi": {
    ghcn: ["USC00208080", "USC00200032"], // TECUMSEH, MI (primary) then ADRIAN 2 NNE, MI (gap filler)
    asos: "ADG", // Lenawee County Airport, Adrian
    ugc: "MIZ082",
    timeZone: "America/Detroit",
    firstSeason: 2014, // 2014-15
  },
};

export const RAW_DIR = new URL("../../data/raw/", import.meta.url);
export const OUT_DIR = new URL("../../src/history/", import.meta.url);

export function seasons(first, lastWinterStart) {
  const out = [];
  for (let y = first; y <= lastWinterStart; y++) out.push(y);
  return out;
}

export async function fetchText(url, tries = 3) {
  for (let i = 0; i < tries; i++) {
    const res = await fetch(url, { headers: { "User-Agent": "(snowday.jpc.io history loader)" } });
    if (res.ok) return res.text();
    if (i === tries - 1) throw new Error(`${res.status} ${url}`);
    await new Promise((r) => setTimeout(r, 2000 * (i + 1)));
  }
  throw new Error("unreachable");
}
