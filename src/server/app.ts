import express, { type Express, type Request, type Response } from "express";
import { z } from "zod";
import type { Category, PriceTier, SearchQuery } from "../domain/types.js";
import type { SearchEngine } from "../search/engine.js";

const VALID_CATEGORIES: readonly Category[] = [
  "restaurant",
  "cafe",
  "fast_food",
  "bakery",
  "bar",
];

const QuerySchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lon: z.coerce.number().min(-180).max(180),
  radius: z.coerce.number().int().positive().max(50_000).default(1500),
  categories: z.string().optional(),
  maxPrice: z.coerce.number().int().min(1).max(4).optional(),
  minRating: z.coerce.number().min(0).max(5).optional(),
  openNow: z.coerce.boolean().optional(),
  limit: z.coerce.number().int().positive().max(100).default(20),
});

function parseCategories(raw: string | undefined): Category[] | undefined {
  if (!raw) return undefined;
  const parsed = raw
    .split(",")
    .map((c) => c.trim())
    .filter((c): c is Category => VALID_CATEGORIES.includes(c as Category));
  return parsed.length > 0 ? parsed : undefined;
}

export function createApp(engine: SearchEngine): Express {
  const app = express();

  app.get("/health", (_req: Request, res: Response) => {
    res.json({ status: "ok" });
  });

  app.get("/search", async (req: Request, res: Response) => {
    const parsed = QuerySchema.safeParse(req.query);
    if (!parsed.success) {
      res.status(400).json({ error: "invalid_query", issues: parsed.error.issues });
      return;
    }
    const q = parsed.data;

    const query: SearchQuery = {
      center: { lat: q.lat, lon: q.lon },
      radiusMeters: q.radius,
      limit: q.limit,
    };
    const categories = parseCategories(q.categories);
    if (categories) query.categories = categories;
    if (q.maxPrice !== undefined) query.maxPriceTier = q.maxPrice as PriceTier;
    if (q.minRating !== undefined) query.minRating = q.minRating;
    if (q.openNow !== undefined) query.openNow = q.openNow;

    try {
      const results = await engine.search(query);
      res.json({ count: results.length, results });
    } catch (err) {
      res.status(502).json({ error: "provider_error", message: (err as Error).message });
    }
  });

  return app;
}
