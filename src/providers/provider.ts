import type { Restaurant, SearchQuery } from "../domain/types.js";

/**
 * A source of restaurant candidates for a geographic query. Implementations may
 * over-fetch (e.g. ignore price/rating filters); the SearchEngine applies the
 * full query predicate, so providers only need to honor location + radius.
 */
export interface RestaurantProvider {
  readonly name: string;
  search(query: SearchQuery): Promise<Restaurant[]>;
}
