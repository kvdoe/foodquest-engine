# Roadmap

Next work, sized as real tasks for in-folder sessions. Each should follow
[CLAUDE.md](./CLAUDE.md): plan first, tests, verify by running, no secrets in chat.

## Near-term
- [ ] **Pagination** for `/search` (`offset` + stable ordering); tests for page boundaries.
- [ ] **Result caching** for the Overpass provider (TTL, keyed by rounded center+radius) to cut latency and respect OSM usage policy.
- [ ] **Open-now from hours data**: parse OSM `opening_hours` instead of relying on a static `openNow` flag.

## Providers
- [ ] **Google Places provider** behind `RestaurantProvider`, key read from `PLACES_API_KEY` (env only). Add a contract test reusing the provider test shape.
- [ ] **Provider fan-out**: merge + dedupe results across providers by name+proximity.

## Hardening
- [ ] Rate limiting + request logging on the API.
- [ ] **Structured errors** with a problem+JSON shape; expand the 4xx/5xx contract tests.
- [ ] Coverage gate in CI (fail under a threshold).

## Product
- [ ] Minimal web UI (map + filters) consuming `/search`.
- [ ] "Healthy" / "vegetarian" cuisine facets surfaced as first-class filters.

## How to verify each
Run `npm run typecheck && npm test`, start the server, and exercise the real
endpoint you changed. Paste the command + result before calling it done.
