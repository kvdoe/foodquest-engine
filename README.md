# foodquest-engine

A typed, testable restaurant-search engine with swappable data providers. It
answers "where should I eat near here?" — filtering by budget, category, rating,
and open-now, and ranking by a diner-centric blend of distance and rating.

This is the **engine**, not a UI. Any frontend (web, React Native, CLI) can sit
on top of the HTTP API or import the `SearchEngine` directly.

## Why it is built this way

- **Provider abstraction.** Data sources implement `RestaurantProvider`. Ships
  with `MemoryProvider` (deterministic, offline — used by tests) and
  `OverpassProvider` (live OpenStreetMap data, **no API key required**).
- **Pure, tested core.** Filtering and ranking are pure functions with unit
  tests; the engine just composes them.
- **Secrets done right.** Config is validated with zod and read from the
  environment. `.env` is git-ignored; only `.env.example` is tracked.

See [PLAN.md](./PLAN.md) for the design plan and [CLAUDE.md](./CLAUDE.md) for the
agent working rules.

## Quickstart

```bash
npm install
cp .env.example .env        # optional; sensible defaults work out of the box
npm test                    # 33 unit/integration tests
npm run typecheck
npm run dev                 # starts the API on :3000 (PROVIDER=memory)
```

## HTTP API

`GET /health` → `{ "status": "ok" }`

`GET /search` — query parameters:

| param        | type                                   | default | notes                          |
| ------------ | -------------------------------------- | ------- | ------------------------------ |
| `lat`,`lon`  | number (required)                      | —       | search center                  |
| `radius`     | meters                                 | 1500    | max 50000                      |
| `categories` | csv of restaurant,cafe,fast_food,bakery,bar | all | category filter            |
| `maxPrice`   | 1–4                                    | —       | budget cap ($–$$$$)            |
| `minRating`  | 0–5                                    | —       | rating floor                   |
| `openNow`    | boolean                                | —       | only currently-open venues     |
| `limit`      | int                                    | 20      | max 100                        |

Example:

```bash
curl "http://localhost:3000/search?lat=37.7956&lon=-122.3933&radius=2000&categories=cafe&maxPrice=2"
```

Response: `{ "count": N, "results": [{ "restaurant": {...}, "distanceMeters": N }] }`

## Live data

Set `PROVIDER=overpass` to query real OpenStreetMap venues (no key needed):

```bash
PROVIDER=overpass npm run dev
```

## Project structure

```
src/
  domain/      types
  geo/         haversine distance
  providers/   RestaurantProvider + memory & overpass implementations
  search/      filters, ranking, engine
  config/      typed env loader
  server/      express app + entrypoint
test/          vitest suites mirroring src/
```

## Scripts

- `npm test` / `npm run test:watch` — vitest
- `npm run typecheck` — `tsc --noEmit` (strict)
- `npm run build` — emit `dist/`
- `npm run dev` — watch-mode server
