# FoodQuest Engine — Plan

Plan written before implementation. Captures goal, architecture, acceptance
checks, and rollback so scope and verification are visible up front.

## Goal

A typed, testable core for restaurant discovery: "find places to eat near me,
filtered by budget / category / rating, ranked by what a diner actually wants."
Reusable behind any UI (web, RN, CLI).

## Architecture

- **Domain types** (`src/domain`): `Restaurant`, `SearchQuery`, `SearchResult`.
- **Geo** (`src/geo`): haversine distance, clamped to avoid antipodal NaN.
- **Providers** (`src/providers`): `RestaurantProvider` interface with two
  implementations — `MemoryProvider` (deterministic, offline, used by tests) and
  `OverpassProvider` (live OpenStreetMap, **no API key by design**). New data
  sources are added behind this interface, never inline.
- **Search** (`src/search`): pure `filters` + `ranking`, composed by `SearchEngine`.
  Providers only honor location+radius; the engine applies the full predicate.
- **Config** (`src/config`): zod-validated env. Secrets read from env only.
- **Server** (`src/server`): Express + zod-validated query params over the engine.

## Acceptance checks

- `npm run typecheck` passes (strict, `noUncheckedIndexedAccess`).
- `npm test` passes — unit coverage for distance, filters, ranking, engine,
  provider mapping, and HTTP contract (200 / 400 / 502).
- No secret value lives in tracked files; `.env` is git-ignored.
- `/search` validates input and returns `{ count, results }`.

## Out of scope (deliberately not changed)

- Real auth, payments, persistence, rate limiting.
- A frontend. This is the engine; UIs consume it.

## Rollback

Each layer is an isolated commit; revert any single commit without breaking the
build. The provider boundary means a bad data-source swap reverts to `memory`
via the `PROVIDER` env var with no code change.
