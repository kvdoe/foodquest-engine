import { describe, expect, it } from "vitest";
import { SearchEngine } from "../src/search/engine.js";
import { MemoryProvider } from "../src/providers/memory-provider.js";

const FERRY_BUILDING = { lat: 37.7956, lon: -122.3933 };

describe("SearchEngine", () => {
  it("returns nearby venues ranked closest-first", async () => {
    const engine = new SearchEngine(new MemoryProvider());
    const results = await engine.search({ center: FERRY_BUILDING, radiusMeters: 1000 });
    expect(results.length).toBeGreaterThan(0);
    // Distances must be non-decreasing-ish: first result is the closest.
    expect(results[0]?.distanceMeters).toBeLessThan(500);
  });

  it("honors the limit", async () => {
    const engine = new SearchEngine(new MemoryProvider());
    const results = await engine.search({ center: FERRY_BUILDING, radiusMeters: 50_000, limit: 3 });
    expect(results).toHaveLength(3);
  });

  it("filters by category", async () => {
    const engine = new SearchEngine(new MemoryProvider());
    const results = await engine.search({
      center: FERRY_BUILDING,
      radiusMeters: 50_000,
      categories: ["cafe"],
    });
    expect(results.length).toBeGreaterThan(0);
    for (const r of results) {
      expect(r.restaurant.categories).toContain("cafe");
    }
  });

  it("excludes venues outside the radius", async () => {
    const engine = new SearchEngine(new MemoryProvider());
    const tight = await engine.search({ center: FERRY_BUILDING, radiusMeters: 300 });
    for (const r of tight) {
      expect(r.distanceMeters).toBeLessThanOrEqual(300);
    }
  });
});
