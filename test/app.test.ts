import { describe, expect, it } from "vitest";
import request from "supertest";
import { createApp } from "../src/server/app.js";
import { SearchEngine } from "../src/search/engine.js";
import { MemoryProvider } from "../src/providers/memory-provider.js";
import type { RestaurantProvider } from "../src/providers/provider.js";

const app = createApp(new SearchEngine(new MemoryProvider()));

describe("HTTP API", () => {
  it("GET /health returns ok", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });

  it("GET /search returns ranked results", async () => {
    const res = await request(app).get("/search").query({ lat: 37.7956, lon: -122.3933, radius: 2000 });
    expect(res.status).toBe(200);
    expect(res.body.count).toBeGreaterThan(0);
    expect(Array.isArray(res.body.results)).toBe(true);
  });

  it("GET /search rejects an out-of-range latitude", async () => {
    const res = await request(app).get("/search").query({ lat: 200, lon: 0 });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("invalid_query");
  });

  it("GET /search surfaces provider failures as 502", async () => {
    const failing: RestaurantProvider = {
      name: "failing",
      search: async () => {
        throw new Error("upstream down");
      },
    };
    const failingApp = createApp(new SearchEngine(failing));
    const res = await request(failingApp).get("/search").query({ lat: 0, lon: 0 });
    expect(res.status).toBe(502);
    expect(res.body.error).toBe("provider_error");
  });
});
