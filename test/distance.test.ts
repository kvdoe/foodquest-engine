import { describe, expect, it } from "vitest";
import { haversineMeters } from "../src/geo/distance.js";

describe("haversineMeters", () => {
  it("returns 0 for identical points", () => {
    expect(haversineMeters({ lat: 37.7956, lon: -122.3933 }, { lat: 37.7956, lon: -122.3933 })).toBe(0);
  });

  it("approximates one degree of longitude at the equator (~111.2 km)", () => {
    const d = haversineMeters({ lat: 0, lon: 0 }, { lat: 0, lon: 1 });
    expect(d).toBeGreaterThan(111_000);
    expect(d).toBeLessThan(111_400);
  });

  it("approximates one degree of latitude (~111.2 km)", () => {
    const d = haversineMeters({ lat: 0, lon: 0 }, { lat: 1, lon: 0 });
    expect(d).toBeGreaterThan(111_000);
    expect(d).toBeLessThan(111_400);
  });

  it("is symmetric", () => {
    const a = { lat: 37.7956, lon: -122.3933 };
    const b = { lat: 37.7509, lon: -122.4181 };
    expect(haversineMeters(a, b)).toBeCloseTo(haversineMeters(b, a), 6);
  });

  it("stays finite for antipodal points (no NaN from asin overflow)", () => {
    const d = haversineMeters({ lat: 0, lon: 0 }, { lat: 0, lon: 180 });
    expect(Number.isFinite(d)).toBe(true);
    expect(d).toBeGreaterThan(20_000_000);
  });
});
