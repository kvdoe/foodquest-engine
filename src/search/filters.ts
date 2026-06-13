import type { Restaurant, SearchQuery } from "../domain/types.js";
import { haversineMeters } from "../geo/distance.js";

export function withinRadius(r: Restaurant, q: SearchQuery): boolean {
  return haversineMeters(q.center, r.coordinates) <= q.radiusMeters;
}

export function matchesCategory(r: Restaurant, q: SearchQuery): boolean {
  if (!q.categories || q.categories.length === 0) return true;
  return r.categories.some((c) => q.categories!.includes(c));
}

export function withinBudget(r: Restaurant, q: SearchQuery): boolean {
  if (q.maxPriceTier === undefined) return true;
  // Unknown price is not a reason to exclude a venue from a budget search —
  // a place with no price data should still surface under a budget cap.
  if (r.priceTier === undefined) return true;
  return r.priceTier <= q.maxPriceTier;
}

export function meetsRating(r: Restaurant, q: SearchQuery): boolean {
  if (q.minRating === undefined) return true;
  // An explicit rating floor excludes venues with no rating data.
  if (r.rating === undefined) return false;
  return r.rating >= q.minRating;
}

export function matchesOpenNow(r: Restaurant, q: SearchQuery): boolean {
  if (!q.openNow) return true;
  return r.openNow === true;
}

/** True when a restaurant satisfies every constraint in the query. */
export function matchesQuery(r: Restaurant, q: SearchQuery): boolean {
  return (
    withinRadius(r, q) &&
    matchesCategory(r, q) &&
    withinBudget(r, q) &&
    meetsRating(r, q) &&
    matchesOpenNow(r, q)
  );
}
