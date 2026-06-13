import type { Restaurant, SearchQuery } from "../domain/types.js";
import type { RestaurantProvider } from "./provider.js";

/**
 * Offline provider seeded with a small, fixed set of San Francisco venues.
 * Deterministic — used by the test suite and for local development without a
 * network dependency. Coordinates are real, ratings/prices are illustrative.
 */
export class MemoryProvider implements RestaurantProvider {
  readonly name = "memory";

  constructor(private readonly seed: Restaurant[] = DEFAULT_SEED) {}

  async search(_query: SearchQuery): Promise<Restaurant[]> {
    // The engine applies geo + attribute filtering; return the full catalog.
    return this.seed.map((r) => ({ ...r }));
  }
}

export const DEFAULT_SEED: Restaurant[] = [
  {
    id: "mem:ferry-building-marketplace",
    name: "Ferry Building Marketplace",
    coordinates: { lat: 37.7956, lon: -122.3933 },
    categories: ["restaurant", "cafe"],
    priceTier: 2,
    rating: 4.6,
    cuisine: ["american", "market"],
    openNow: true,
    source: "memory",
  },
  {
    id: "mem:blue-bottle-ferry",
    name: "Blue Bottle Coffee",
    coordinates: { lat: 37.7958, lon: -122.3935 },
    categories: ["cafe"],
    priceTier: 2,
    rating: 4.4,
    cuisine: ["coffee"],
    openNow: true,
    source: "memory",
  },
  {
    id: "mem:tartine-manufactory",
    name: "Tartine Manufactory",
    coordinates: { lat: 37.7615, lon: -122.4117 },
    categories: ["bakery", "cafe"],
    priceTier: 3,
    rating: 4.5,
    cuisine: ["bakery", "californian"],
    openNow: false,
    source: "memory",
  },
  {
    id: "mem:la-taqueria",
    name: "La Taqueria",
    coordinates: { lat: 37.7509, lon: -122.4181 },
    categories: ["restaurant", "fast_food"],
    priceTier: 1,
    rating: 4.7,
    cuisine: ["mexican"],
    openNow: true,
    source: "memory",
  },
  {
    id: "mem:zuni-cafe",
    name: "Zuni Café",
    coordinates: { lat: 37.7727, lon: -122.4226 },
    categories: ["restaurant"],
    priceTier: 4,
    rating: 4.5,
    cuisine: ["mediterranean"],
    openNow: true,
    source: "memory",
  },
  {
    id: "mem:the-snug",
    name: "The Snug",
    coordinates: { lat: 37.7906, lon: -122.4253 },
    categories: ["bar", "restaurant"],
    priceTier: 2,
    rating: 4.3,
    cuisine: ["cocktails", "small_plates"],
    openNow: false,
    source: "memory",
  },
  {
    id: "mem:nopa",
    name: "Nopa",
    coordinates: { lat: 37.7749, lon: -122.4374 },
    categories: ["restaurant"],
    priceTier: 3,
    rating: 4.6,
    cuisine: ["californian", "healthy"],
    openNow: true,
    source: "memory",
  },
  {
    id: "mem:unrated-pop-up",
    name: "Mission Pop-Up Kitchen",
    coordinates: { lat: 37.7585, lon: -122.4151 },
    categories: ["restaurant"],
    // Deliberately missing priceTier and rating: exercises unknown-data paths.
    openNow: true,
    source: "memory",
  },
];
