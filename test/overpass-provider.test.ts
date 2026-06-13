import { describe, expect, it, vi } from "vitest";
import { OverpassProvider } from "../src/providers/overpass-provider.js";

const SAMPLE = {
  elements: [
    {
      type: "node",
      id: 1,
      lat: 37.7956,
      lon: -122.3933,
      tags: { amenity: "cafe", name: "Blue Bottle", cuisine: "coffee", website: "https://bluebottle.test" },
    },
    {
      type: "way",
      id: 2,
      center: { lat: 37.75, lon: -122.41 },
      tags: { amenity: "restaurant", name: "La Taqueria" },
    },
    // Dropped: no name.
    { type: "node", id: 3, lat: 37.7, lon: -122.4, tags: { amenity: "bar" } },
    // Dropped: unmapped amenity.
    { type: "node", id: 4, lat: 37.7, lon: -122.4, tags: { amenity: "pharmacy", name: "X" } },
  ],
};

function fakeFetch(payload: unknown, ok = true, status = 200): typeof fetch {
  return vi.fn(async () =>
    ({
      ok,
      status,
      statusText: ok ? "OK" : "Error",
      json: async () => payload,
    }) as Response,
  ) as unknown as typeof fetch;
}

describe("OverpassProvider", () => {
  it("maps elements to restaurants and drops unusable ones", async () => {
    const provider = new OverpassProvider("https://overpass.test", fakeFetch(SAMPLE));
    const out = await provider.search({ center: { lat: 37.79, lon: -122.39 }, radiusMeters: 1500 });
    expect(out).toHaveLength(2);
    const cafe = out.find((r) => r.name === "Blue Bottle");
    expect(cafe?.categories).toEqual(["cafe"]);
    expect(cafe?.cuisine).toEqual(["coffee"]);
    expect(cafe?.website).toBe("https://bluebottle.test");
    expect(cafe?.id).toBe("osm:node/1");
    const taqueria = out.find((r) => r.name === "La Taqueria");
    expect(taqueria?.coordinates).toEqual({ lat: 37.75, lon: -122.41 });
  });

  it("throws on a non-ok response", async () => {
    const provider = new OverpassProvider("https://overpass.test", fakeFetch({}, false, 504));
    await expect(
      provider.search({ center: { lat: 0, lon: 0 }, radiusMeters: 100 }),
    ).rejects.toThrow(/Overpass request failed: 504/);
  });
});
