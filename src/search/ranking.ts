import type { SearchResult } from "../domain/types.js";

/** Distance (m) beyond which closeness contributes nothing to the score. */
const CLOSENESS_REFERENCE_METERS = 5000;
const CLOSENESS_WEIGHT = 0.7;
const RATING_WEIGHT = 0.3;
/** Neutral rating assumed for venues with no rating data. */
const NEUTRAL_RATING = 3;

/**
 * Rank results so the diner sees the best nearby option first. Distance
 * dominates; rating breaks ties and nudges near-equal options.
 */
export function rankResults(results: SearchResult[]): SearchResult[] {
  return [...results].sort((a, b) => score(b) - score(a));
}

export function score(result: SearchResult): number {
  const rating = result.restaurant.rating ?? NEUTRAL_RATING;
  const closeness = Math.max(0, 1 - result.distanceMeters / CLOSENESS_REFERENCE_METERS);
  return closeness * CLOSENESS_WEIGHT + (rating / 5) * RATING_WEIGHT;
}
