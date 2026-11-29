# Journal

Append-only. Each entry records why a decision was made, not what happened.

## 2026-11-29

- OpenSpec change `twisty-puzzle-platform` proposed and approved for apply; six capabilities and 54 tasks recorded in `openspec/changes/twisty-puzzle-platform/`.
- Web chosen as the target surface because three.js is native there; mobile mirrors it with native controls rather than wrapping the web app.
- Moves derive from geometry by rotating sticker slots around a face normal; per-puzzle move tables rejected because they do not scale to arbitrary N.
- Exact solving limited to 2x2 and 3x3; other families return a typed `unsupported` result so no fake solution can reach a user.
- Work is on branch `feat/twisty-puzzle-platform`; no push or PR authorized.
- Move permutations derive from layer rotation about a face normal; cuboid turns are restricted to axes whose perpendicular sides match, since a 2x3x4 cuboid has no physically legal face turn.
- Megaminx faces are discovered as outermost coplanar vertex shells; inner five-vertex planes were initially mistaken for faces and produced 24 faces instead of 12.
- 2x2 uses IDA* with corner orientation and permutation distance tables derived from the same geometry; 3x3 uses cubejs Kociemba with a facelet mapping verified against every face turn. Every returned sequence is replayed before a solved result is reported.
- Web mock captured at `docs/mocks/2026-11-29-twisty-web/shot.png` from the real HTML file; production UI code waits for owner review against that screenshot.
- Expo SDK 54 docs confirm `expo-gl` GLView and `expo-three`; Expo Go's curated library list does not confirm expo-gl, so the mobile surface targets a development build.
- Owner authorized creating a GitHub remote and pushing on 2026-11-29; supersedes the earlier "no push or PR authorized" entry for this day. PR and reviewer replies remain owner-gated.
