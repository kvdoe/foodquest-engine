import { describe, expect, it } from "vitest";
import type { Restaurant, SearchResult } from "../src/domain/types.js";
import { rankResults, score } from "../src/search/ranking.js";

function result(distanceMeters: number, rating?: number): SearchResult {
  const restaurant: Restaurant = {
    id: `r:${distanceMeters}:${rating ?? "na"}`,
    name: "R",
    coordinates: { lat: 0, lon: 0 },
    categories: ["restaurant"],
    source: "test",
  };
  if (rating !== undefined) restaurant.rating = rating;
  return { restaurant, distanceMeters };
}

describe("rankResults", () => {
  it("ranks a closer venue ahead of a far one at equal rating", () => {
    const ranked = rankResults([result(4000, 4.5), result(200, 4.5)]);
    expect(ranked[0]?.distanceMeters).toBe(200);
  });

  it("uses rating to break near-equal distances", () => {
    const ranked = rankResults([result(300, 3.5), result(300, 4.8)]);
    expect(ranked[0]?.restaurant.rating).toBe(4.8);
  });

  it("does not mutate the input array", () => {
    const input = [result(4000, 4.5), result(200, 4.5)];
    const snapshot = input.map((r) => r.distanceMeters);
    rankResults(input);
    expect(input.map((r) => r.distanceMeters)).toEqual(snapshot);
  });
});

describe("score", () => {
  it("treats unknown rating as neutral, not zero", () => {
    expect(score(result(0))).toBeGreaterThan(score(result(0, 1)));
  });
});
