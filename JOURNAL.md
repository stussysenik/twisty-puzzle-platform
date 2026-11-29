# Journal

Append-only. Each entry records why a decision was made, not what happened.

## 2026-11-29

- OpenSpec change `twisty-puzzle-platform` proposed and approved for apply; six capabilities and 54 tasks recorded in `openspec/changes/twisty-puzzle-platform/`.
- Web chosen as the target surface because three.js is native there; mobile mirrors it with native controls rather than wrapping the web app.
- Moves derive from geometry by rotating sticker slots around a face normal; per-puzzle move tables rejected because they do not scale to arbitrary N.
- Exact solving limited to 2x2 and 3x3; other families return a typed `unsupported` result so no fake solution can reach a user.
- Work is on branch `feat/twisty-puzzle-platform`; no push or PR authorized.
