import { describe, expect, it } from "vitest";
import type { Restaurant, SearchQuery } from "../src/domain/types.js";
import {
  matchesCategory,
  matchesOpenNow,
  matchesQuery,
  meetsRating,
  withinBudget,
  withinRadius,
} from "../src/search/filters.js";

const base: Restaurant = {
  id: "t:1",
  name: "Test Venue",
  coordinates: { lat: 37.7956, lon: -122.3933 },
  categories: ["restaurant"],
  priceTier: 2,
  rating: 4.2,
  openNow: true,
  source: "test",
};

const query: SearchQuery = {
  center: { lat: 37.7956, lon: -122.3933 },
  radiusMeters: 1000,
};

describe("withinRadius", () => {
  it("includes a venue at the center", () => {
    expect(withinRadius(base, query)).toBe(true);
  });

  it("excludes a venue beyond the radius", () => {
    const far: Restaurant = { ...base, coordinates: { lat: 37.9, lon: -122.3933 } };
    expect(withinRadius(far, query)).toBe(false);
  });
});

describe("matchesCategory", () => {
  it("matches when no category filter is set", () => {
    expect(matchesCategory(base, query)).toBe(true);
  });

  it("matches on category overlap", () => {
    expect(matchesCategory(base, { ...query, categories: ["restaurant", "bar"] })).toBe(true);
  });

  it("rejects when no category overlaps", () => {
    expect(matchesCategory(base, { ...query, categories: ["cafe"] })).toBe(false);
  });
});

describe("withinBudget", () => {
  it("includes everything when no budget cap is set", () => {
    expect(withinBudget(base, query)).toBe(true);
  });

  it("includes a venue at or under the cap", () => {
    expect(withinBudget({ ...base, priceTier: 2 }, { ...query, maxPriceTier: 2 })).toBe(true);
    expect(withinBudget({ ...base, priceTier: 1 }, { ...query, maxPriceTier: 2 })).toBe(true);
  });

  it("excludes a venue above the cap", () => {
    expect(withinBudget({ ...base, priceTier: 4 }, { ...query, maxPriceTier: 2 })).toBe(false);
  });

  it("includes venues with unknown price under a budget cap", () => {
    const { priceTier: _omit, ...noPrice } = base;
    expect(withinBudget(noPrice as Restaurant, { ...query, maxPriceTier: 2 })).toBe(true);
  });
});

describe("meetsRating", () => {
  it("includes everything when no rating floor is set", () => {
    expect(meetsRating(base, query)).toBe(true);
  });

  it("respects an explicit rating floor", () => {
    expect(meetsRating({ ...base, rating: 4.5 }, { ...query, minRating: 4 })).toBe(true);
    expect(meetsRating({ ...base, rating: 3.5 }, { ...query, minRating: 4 })).toBe(false);
  });

  it("excludes unrated venues when a floor is set", () => {
    const { rating: _omit, ...unrated } = base;
    expect(meetsRating(unrated as Restaurant, { ...query, minRating: 4 })).toBe(false);
  });
});

describe("matchesOpenNow", () => {
  it("ignores open state when not requested", () => {
    expect(matchesOpenNow({ ...base, openNow: false }, query)).toBe(true);
  });

  it("requires openNow when requested", () => {
    expect(matchesOpenNow({ ...base, openNow: true }, { ...query, openNow: true })).toBe(true);
    expect(matchesOpenNow({ ...base, openNow: false }, { ...query, openNow: true })).toBe(false);
  });
});

describe("matchesQuery", () => {
  it("requires every predicate to pass", () => {
    expect(matchesQuery(base, { ...query, categories: ["restaurant"], maxPriceTier: 2, minRating: 4, openNow: true })).toBe(true);
    expect(matchesQuery(base, { ...query, minRating: 4.5 })).toBe(false);
  });
});
