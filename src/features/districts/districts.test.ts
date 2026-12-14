import { describe, expect, it } from "vitest";
import { DEFAULT_DISTRICT, DISTRICTS, districtBySlug, placeFromDistrict, placeFromZip } from "./districts";

describe("districts", () => {
  it("defaults to Tecumseh and has unique slugs", () => {
    expect(DEFAULT_DISTRICT.slug).toBe("tecumseh-mi");
    expect(new Set(DISTRICTS.map((d) => d.slug)).size).toBe(DISTRICTS.length);
    expect(districtBySlug("ann-arbor-mi")?.short).toBe("Ann Arbor");
    expect(districtBySlug(null)).toBeUndefined();
  });
  it("builds places", () => {
    expect(placeFromDistrict(DEFAULT_DISTRICT).label).toBe("Tecumseh Public Schools");
    const z = placeFromZip("Adrian", "MI", "49221", 41.9, -84.0);
    expect(z).toMatchObject({ label: "Adrian, MI 49221", slug: null, assumptions: { thresholdIn: 5 } });
  });
});
