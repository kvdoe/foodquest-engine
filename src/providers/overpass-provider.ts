import type { Category, Restaurant, SearchQuery } from "../domain/types.js";
import type { RestaurantProvider } from "./provider.js";

interface OverpassElement {
  type: string;
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

interface OverpassResponse {
  elements: OverpassElement[];
}

const AMENITY_TO_CATEGORY: Record<string, Category> = {
  restaurant: "restaurant",
  cafe: "cafe",
  fast_food: "fast_food",
  bar: "bar",
};

/**
 * Live provider backed by OpenStreetMap via the Overpass API. Requires NO API
 * key — a deliberate choice so the engine has a real data source with zero
 * secrets. `fetch` is injectable so the provider is testable without a network.
 */
export class OverpassProvider implements RestaurantProvider {
  readonly name = "overpass";

  constructor(
    private readonly endpoint = "https://overpass-api.de/api/interpreter",
    private readonly fetchImpl: typeof fetch = fetch,
  ) {}

  async search(query: SearchQuery): Promise<Restaurant[]> {
    const ql = this.buildQuery(query);
    const res = await this.fetchImpl(this.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: `data=${encodeURIComponent(ql)}`,
    });
    if (!res.ok) {
      throw new Error(`Overpass request failed: ${res.status} ${res.statusText}`);
    }
    const json = (await res.json()) as OverpassResponse;
    return json.elements
      .map((e) => this.toRestaurant(e))
      .filter((r): r is Restaurant => r !== null);
  }

  private buildQuery(query: SearchQuery): string {
    const { lat, lon } = query.center;
    const radius = Math.round(query.radiusMeters);
    const amenities = Object.keys(AMENITY_TO_CATEGORY).join("|");
    return [
      "[out:json][timeout:25];",
      "(",
      `  node["amenity"~"${amenities}"](around:${radius},${lat},${lon});`,
      `  way["amenity"~"${amenities}"](around:${radius},${lat},${lon});`,
      ");",
      "out center tags;",
    ].join("\n");
  }

  private toRestaurant(e: OverpassElement): Restaurant | null {
    const tags = e.tags ?? {};
    const amenity = tags["amenity"];
    const category = amenity ? AMENITY_TO_CATEGORY[amenity] : undefined;
    const coords =
      e.center ??
      (e.lat !== undefined && e.lon !== undefined ? { lat: e.lat, lon: e.lon } : undefined);
    const name = tags["name"];
    if (!category || !coords || !name) return null;

    const cuisine = tags["cuisine"];
    const website = tags["website"];
    const restaurant: Restaurant = {
      id: `osm:${e.type}/${e.id}`,
      name,
      coordinates: coords,
      categories: [category],
      source: "overpass",
    };
    if (cuisine) restaurant.cuisine = cuisine.split(";");
    if (website) restaurant.website = website;
    return restaurant;
  }
}
