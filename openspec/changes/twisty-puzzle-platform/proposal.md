## Why

Twisty puzzles are currently built one app per family: a 4x4 folder today, a megaminx app tomorrow, each with its own state model and renderer. That repeats the same work and gives the owner no single surface where every shape lives. This change establishes one product, one puzzle model, and one API behind both a web and a mobile experience.

The work is happening now because the folder is empty — there is no legacy state model to preserve — and because the requested stack (Turborepo, Hono, three.js, Expo) permits one shared core to serve every surface.

## What Changes

- Add a generic twisty-puzzle model covering cube families at arbitrary N, rectangular cuboids, and non-cubic families (megaminx, pyraminx, skewb), with one representation for state, moves, scramble, and serialization.
- Add a puzzle catalog that enumerates every supported shape and its move set to both clients and the API.
- Add a Hono API for catalog reads, shareable puzzle sessions, and solve requests.
- Add a three.js web surface with orbit, drag-to-twist, and move history.
- Add an Expo mobile surface consuming the same core, with native controls and an OpenGL renderer.
- Add a solve engine with an honest capability boundary: exact solving where implemented, a structured `unsupported` result otherwise. No simulated or fabricated solutions.
- Add Turborepo workspace wiring, strict TypeScript, lint and format gates, and a task ledger.

## Capabilities

### New Capabilities

- `puzzle-model`: geometry-driven state, move permutations, scramble generation, and portable serialization for any supported twisty puzzle family at any declared size.
- `puzzle-catalog`: the set of available puzzles, their dimensions and move sets, exposed identically to web, mobile, and API clients.
- `share-sessions`: encode and restore a puzzle's state and move history through the Hono API so a session survives a reload or a device switch.
- `solve-engine`: solve requests with an explicit support matrix; exact results for supported puzzles, a typed unsupported result for the rest.
- `web-surface`: the web experience — interactive three.js renderer, puzzle picker, move history, undo/redo, and share actions.
- `mobile-surface`: the Expo experience — the same core and interactions with native-feeling controls on iOS and Android.

### Modified Capabilities

None. `openspec/specs/` is empty.

## Impact

- New monorepo at the workspace root: `apps/web`, `apps/mobile`, `packages/cube-core`, `packages/api`, `packages/ui`, plus `turbo.json` and `pnpm-workspace.yaml`.
- New dependencies: React, three.js, react-three-fiber, Hono, Expo Router, expo-gl, Zod, and the strict TypeScript toolchain.
- New contributor surfaces: OpenSpec change ledger, `AGENTS.md` deltas, `JOURNAL.md`, `DOCS.md`.
- No existing consumers, APIs, or data migrations.
- REA is an investigation tool for later reference targets; it does not change the product model.
