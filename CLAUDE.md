# FoodQuest Engine — Agent Rules

Durable working agreement for any agent (or human) touching this repo. Derived
from real review feedback: make judgment visible *before* changing files.

## Project guard
- Confirm the working directory is `foodquest-engine` before editing. Print the
  path and the files you intend to touch. If you are somewhere else, stop.

## Plan before multi-system changes
Before any change spanning more than two files or touching the provider / env /
server contracts, state:
- Files you expect to touch
- Risks and what can break
- What you will **not** change
- How we verify it
- Any choice that needs approval

Do not implement until the plan is acknowledged.

## Verification is required, by default
- Run `npm run typecheck` **and** `npm test`. Paste the exact command and result.
- State what passed and what might still be broken. If you cannot verify, say so.
- Never claim "done" or "matches exactly" without showing the passing run.

## Secrets — never in chat
- Never ask anyone to paste a secret into the conversation, and never print one.
- New config goes in `.env.example` with a placeholder name; real values live in
  the local git-ignored `.env` (or the deploy platform's env settings).
- After a value is set, verify only that the variable *exists* — never echo it.
- Prefer keyless data sources (Overpass is keyless on purpose).

## Architecture review before platform changes
Before swapping a data provider, changing the env schema, or altering the HTTP
contract, explain: the options, why this one, which files change, what can
break, and how to roll back.

## Invariants (keep these tested)
- Data sources are added behind `RestaurantProvider` — no inline fetches in the
  engine or server.
- Unknown price is **not** treated as expensive: a venue with no price data is
  included under a budget cap. (Regression-tested — see `test/filters.test.ts`.)
- Unknown rating is excluded only when an explicit `minRating` floor is set.
- Provider failures surface as HTTP `502`, invalid input as `400`.
