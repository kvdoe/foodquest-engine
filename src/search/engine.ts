import type { SearchQuery, SearchResult } from "../domain/types.js";
import type { RestaurantProvider } from "../providers/provider.js";
import { haversineMeters } from "../geo/distance.js";
import { matchesQuery } from "./filters.js";
import { rankResults } from "./ranking.js";

/**
 * Orchestrates a search: fetch candidates from the provider, apply the query
 * predicate, attach distances, rank, and apply the optional limit.
 */
export class SearchEngine {
  constructor(private readonly provider: RestaurantProvider) {}

  async search(query: SearchQuery): Promise<SearchResult[]> {
    const candidates = await this.provider.search(query);
    const matched: SearchResult[] = candidates
      .filter((r) => matchesQuery(r, query))
      .map((r) => ({
        restaurant: r,
        distanceMeters: haversineMeters(query.center, r.coordinates),
      }));

    const ranked = rankResults(matched);
    return query.limit !== undefined ? ranked.slice(0, query.limit) : ranked;
  }
}
