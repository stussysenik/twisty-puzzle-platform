## Context

The workspace `/Users/s3nik/Desktop/rubiks-cube-4x4` is empty apart from this OpenSpec change and an initial git commit. No product code, no dependencies, and no existing specs constrain the design. The owner wants one website and one mobile app covering every twisty puzzle family, built on Turborepo, Hono, three.js, and Expo.

The load-bearing constraint is that "all families" cannot mean a hand-written move table per puzzle. The model must derive moves from geometry so a new puzzle is a declaration, not a new engine.

```mermaid
flowchart TD
    D[Puzzle declaration] --> C[cube-core: geometry + permutations]
    C --> S[Immutable state + history]
    S --> W[Web: react-three-fiber]
    S --> M[Mobile: Expo + expo-gl]
    S --> A[Hono API: catalog + sessions + solve]
    A --> W
    A --> M
```

## Goals / Non-Goals

**Goals:**
- One puzzle declaration format covering NxN cubes, cuboids, megaminx, pyraminx, and skewb.
- One shared core package used unchanged by web, mobile, and API.
- An operable interactive surface before the full family matrix lands.
- Honest solve results with a published support matrix.
- Strict TypeScript, lint, format, and test gates on every package.

**Non-Goals:**
- A general solver for arbitrary twisty puzzles. Exact solving ships only for declared sizes.
- Store submission, EAS builds, and any credit-spending cloud job.
- Authentication, accounts, and user-generated puzzle families.
- Reverse engineering a third-party app in this change. REA remains available for a later, named target.

## Decisions

### 1. Derive moves from geometry, not per-puzzle tables
A puzzle declaration contains face normals, face polygons, and a sticker-to-piece map. A move is computed as the permutation induced by rotating the stickers in a layer around a face normal. Adding a family means adding a generator, not editing the state engine. Rejected alternative: hand-authored cycle notation per puzzle — it does not scale to arbitrary N and duplicates correctness proofs.

### 2. Pure-TS core as a workspace package
`packages/cube-core` has no React, DOM, or Expo imports. State is immutable, moves are precomputed `Uint16Array` permutations, and history is a plain array of move records. Both renderers and the API import the same package. Rejected alternative: duplicate logic per app — it breaks the "same catalog / same state" requirement immediately.

### 3. Web is the target; mobile is the variant
The first interactive surface is the web app with React Three Fiber. Layout, controls, and tokens are proved there, then the Expo app mirrors them with native controls. This follows target-first wireframing: the target decides breakpoints and gestures before the variant is built.

### 4. Mobile rendering uses expo-gl with the same three.js scene code
Scene construction lives in a shared module; each surface supplies only its canvas and input adapter. `expo-gl` requires a development build rather than stock Expo Go on current SDKs, so the mobile surface is validated on a dev client. Rejected alternative: WebView wrapping the web app — it would fake a native surface and lose native controls. This decision is re-checked against the installed SDK's docs before implementation.

### 5. Hono API is stateless except for sessions
Catalog and solve routes are pure. Session storage starts as a bounded in-memory map behind an interface, so a persistent store can replace it without touching route handlers. All payloads are validated with Zod at the boundary.

### 6. Solve support is a matrix, not a promise
`2×2` and `3×3` get exact solvers. Every other declared puzzle returns a typed `unsupported` outcome. The engine replays any returned sequence before reporting success. A fabricated solution is treated as a defect.

### 7. Mocks before production paint
Each new interactive surface is first a throwaway HTML mock on the project's real tokens, captured as a screenshot under `docs/mocks/<date>-<slug>/`. Production code follows owner review against that screenshot. This is a process gate, not a runtime feature.

### 8. Toolchain
pnpm workspaces + Turborepo. Strict `tsc`, `oxlint`, and Prettier run as Turbo tasks. Husky hooks run format and typecheck before commit. The root manifest owns `dev`, `dev:web`, `dev:mobile`, `test`, and `lint` commands.

## Risks / Trade-offs

- [Geometry-derived moves may produce incorrect permutation order for non-cubic families] → Verify each generator with inverse and four-fold/five-fold return-to-identity tests before wiring a renderer.
- [expo-gl is unavailable in Expo Go on some SDKs] → Confirm SDK support from version-pinned docs; use a development build for device verification.
- [Arbitrary N has a rendering cost ceiling] → Cap interactive size per family in the catalog and state the cap in the UI; larger declarations remain model-valid but are not rendered.
- [A general solver is out of reach] → Publish the support matrix in the catalog and show `unsupported` rather than stalling or guessing.
- [One shared core raises the blast radius of a model bug] → Keep move-permutation tests as the gate every surface runs in CI.
- [Session storage is in-memory] → Document eviction; replace behind the interface before any multi-instance deployment.

## Migration Plan

Greenfield. No migration and no rollback of existing behavior. Rollback for each step is a git revert on the feature branch; the OpenSpec change stays open until every task passes its gate.

## Open Questions

- The exact maximum interactive N per family is set after rendering benchmarks, not before.
- Whether to add a persistent session store depends on whether shared links must survive a process restart.
