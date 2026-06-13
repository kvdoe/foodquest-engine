/** Geographic point in decimal degrees (WGS84). */
export interface Coordinates {
  lat: number;
  lon: number;
}

/** Price bands, mirroring the common $ / $$ / $$$ / $$$$ scale. */
export type PriceTier = 1 | 2 | 3 | 4;

/** Coarse venue categories a diner filters on. */
export type Category = "restaurant" | "cafe" | "fast_food" | "bakery" | "bar";

export interface Restaurant {
  id: string;
  name: string;
  coordinates: Coordinates;
  categories: Category[];
  priceTier?: PriceTier;
  /** 0..5; absent when the source has no rating. */
  rating?: number;
  cuisine?: string[];
  openNow?: boolean;
  website?: string;
  /** Provider that produced this record (e.g. "memory", "overpass"). */
  source: string;
}

export interface SearchQuery {
  center: Coordinates;
  radiusMeters: number;
  categories?: Category[];
  maxPriceTier?: PriceTier;
  /** Minimum acceptable rating (0..5). */
  minRating?: number;
  openNow?: boolean;
  limit?: number;
}

export interface SearchResult {
  restaurant: Restaurant;
  distanceMeters: number;
}
