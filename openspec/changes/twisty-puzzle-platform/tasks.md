## 1. Workspace foundation

- [x] 1.1 Create pnpm workspace with `apps/*` and `packages/*` globs
- [x] 1.2 Add root manifest with `dev`, `dev:web`, `dev:mobile`, `test`, `lint`, `typecheck` scripts
- [x] 1.3 Add `turbo.json` with build, test, lint, and typecheck pipelines
- [x] 1.4 Add strict base `tsconfig.json`, `oxlint` config, and Prettier config
- [x] 1.5 Add Husky pre-commit hooks for format, lint, and typecheck
- [x] 1.6 Add `.gitignore` for `node_modules`, build output, and Expo artifacts
- [x] 1.7 Add `AGENTS.md` with this repo's deltas, `JOURNAL.md`, and `DOCS.md`
- [x] 1.8 Verify `pnpm install`, `pnpm lint`, `pnpm typecheck` all exit 0 on a clean checkout

## 2. Puzzle core model

- [ ] 2.1 Define the puzzle declaration type: family, size, faces, stickers, move set
- [ ] 2.2 Implement immutable state as typed arrays with no in-place mutation
- [ ] 2.3 Implement cube generator for any N ≥ 2 and cuboid generator for a,b,c ≥ 2
- [ ] 2.4 Implement megaminx, pyraminx, and skewb generators from face geometry
- [ ] 2.5 Derive move permutations from layer rotation around a face normal
- [ ] 2.6 Implement inverse move and verify inverse-restore for every generator
- [ ] 2.7 Implement seeded scramble with no adjacent same-face moves
- [ ] 2.8 Implement versioned state serialization with checksum and declaration match
- [ ] 2.9 Add typed errors for bad move names, mismatched declarations, and tampered payloads
- [ ] 2.10 Test all `puzzle-model` scenarios green with Vitest

## 3. Puzzle catalog

- [ ] 3.1 Define catalog entry type with stable id, size range, notation, and solve flag
- [ ] 3.2 Populate catalog with cube, cuboid, megaminx, pyraminx, and skewb entries
- [ ] 3.3 Export catalog from one package consumed by core, API, web, and mobile
- [ ] 3.4 Test that web, mobile, and API see identical identifiers and declarations

## 4. Hono API

- [ ] 4.1 Create `packages/api` Hono app with `/catalog`, `/sessions`, `/solve` routes
- [ ] 4.2 Validate every request body with Zod at the route boundary
- [ ] 4.3 Implement bounded in-memory session store behind an interface
- [ ] 4.4 Return typed 400, 404, and unsupported responses with no partial payloads
- [ ] 4.5 Add integration tests for create, restore, unknown id, and invalid payload

## 5. Solve engine

- [ ] 5.1 Define solve result union: solved, unsupported, error
- [ ] 5.2 Implement exact solver for 2×2 and 3×3
- [ ] 5.3 Replay returned move sequences before reporting a solved outcome
- [ ] 5.4 Publish the support matrix from the catalog and return unsupported for all others
- [ ] 5.5 Enforce time and move-count bounds with a typed timeout outcome
- [ ] 5.6 Test that no outcome ever carries an unverified sequence

## 6. Web surface

- [ ] 6.1 Build a throwaway HTML mock on real tokens and capture `docs/mocks/<date>-twisty-web/shot.png`
- [ ] 6.2 Get owner review against the mock screenshot before production code
- [ ] 6.3 Scaffold Vite + React app with React Three Fiber canvas
- [ ] 6.4 Build one renderer adapter that draws any catalog declaration
- [ ] 6.5 Wire drag-to-twist into core moves and history
- [ ] 6.6 Add labeled picker, undo, redo, scramble, reset, solve, and share controls
- [ ] 6.7 Add honest loading, empty, error, and unsupported states
- [ ] 6.8 Verify in a real browser with before/after screenshots of the same view

## 7. Mobile surface

- [ ] 7.1 Confirm `expo-gl` support against the installed SDK's version-pinned docs
- [ ] 7.2 Scaffold Expo Router app in `apps/mobile` with a development build
- [ ] 7.3 Share the scene-construction module between web and mobile
- [ ] 7.4 Add touch input adapter mapping drags to core moves
- [ ] 7.5 Use native picker and sheet controls for puzzle selection
- [ ] 7.6 Persist declaration, state, and history locally and restore on relaunch offline
- [ ] 7.7 Handle shared-session deep links without overwriting local state on failure
- [ ] 7.8 Verify on device or simulator with screenshots of the same scenarios as web

## 8. Delivery gate

- [ ] 8.1 Run full Turbo gate: lint, typecheck, unit, API integration, browser, device
- [ ] 8.2 Diff behavior against `main` and record the delta in `JOURNAL.md`
- [ ] 8.3 Close each task with its evidence path and command in `DOCS.md`
- [ ] 8.4 Validate the OpenSpec change and report artifact status
- [ ] 8.5 Ask for explicit owner authorization before any push, PR, or reviewer reply
