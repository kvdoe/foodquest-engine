import { loadEnv } from "../config/env.js";
import { MemoryProvider } from "../providers/memory-provider.js";
import { OverpassProvider } from "../providers/overpass-provider.js";
import type { RestaurantProvider } from "../providers/provider.js";
import { SearchEngine } from "../search/engine.js";
import { createApp } from "./app.js";

const env = loadEnv();

const provider: RestaurantProvider =
  env.PROVIDER === "overpass" ? new OverpassProvider(env.OVERPASS_URL) : new MemoryProvider();

const engine = new SearchEngine(provider);
const app = createApp(engine);

app.listen(env.PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`foodquest-engine listening on :${env.PORT} (provider=${provider.name})`);
});
