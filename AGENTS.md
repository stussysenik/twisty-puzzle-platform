# Project deltas

This file carries deltas only. The global house mandate outranks nothing here;
this file outranks it for this repo.

## Observed and agreed structure

- Web is the target surface; mobile is the variant proved against it.
- `packages/cube-core` holds pure TypeScript with no DOM, React, or Expo imports.
- `packages/catalog` is the only source of puzzle identifiers and declarations.
- `packages/api` is Hono; `apps/web` is Vite + React Three Fiber; `apps/mobile` is Expo Router.
- Root keeps only manifest, config, and role docs. New top-level folders need a fresh owner yes.

## Commands

- `pnpm dev` starts every local surface; `pnpm dev:web` and `pnpm dev:mobile` start one.
- `pnpm test`, `pnpm lint`, `pnpm typecheck` are the cheap gate.
- Ctrl+C must release the port. Prove with `lsof -ti tcp:<port>`.

## Gates

- Mocks before production paint: `docs/mocks/<date>-<slug>/mock.html` and `shot.png`.
- Owner review against the screenshot is required before production UI code.
- Visual changes ship with before/after captures from the real surface.
- Push, PR, and reviewer replies require explicit owner authorization in that turn.

## Owner-kept files

`JOURNAL.md` and `DOCS.md` are agent-maintained. No owner-authored manual markdown exists yet.
