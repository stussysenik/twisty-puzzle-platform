import { describe, expect, it } from "vitest";
import { CATALOG } from "@twisty/catalog";
import { buildPuzzle, serializeState, solvedState } from "@twisty/cube-core";
import { createApp } from "../src/app";
import { createMemoryStore } from "../src/store";

const puzzle = buildPuzzle("cube", { kind: "cube", n: 2 });
const state = serializeState(puzzle, solvedState(puzzle));

function testApp(capacity = 10) {
  return createApp({ baseUrl: "https://twisty.test", store: createMemoryStore(capacity) });
}

async function post(app: ReturnType<typeof createApp>, path: string, body: unknown) {
  return app.request(path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body)
  });
}

describe("api routes", () => {
  it("serves the same catalog identifiers every client reads", async () => {
    const response = await testApp().request("/catalog");
    const payload = (await response.json()) as { id: string }[];
    expect(response.status).toBe(200);
    expect(payload.map((entry) => entry.id)).toEqual(CATALOG.map((entry) => entry.id));
  });

  it("creates and restores a shareable session", async () => {
    const app = testApp();
    const created = await post(app, "/sessions", {
      puzzleId: "cube-2",
      sessionId: "session-one",
      state,
      history: []
    });
    expect(created.status).toBe(201);
    const body = (await created.json()) as { id: string; shareUrl: string };
    expect(body).toEqual({
      id: "session-one",
      shareUrl: "https://twisty.test/s/session-one"
    });

    const restored = await app.request("/sessions/session-one");
    const session = (await restored.json()) as { state: string; puzzleId: string };
    expect(session.state).toBe(state);
    expect(session.puzzleId).toBe("cube-2");
  });

  it("rejects an unknown puzzle and a tampered state", async () => {
    const app = testApp();
    const unknown = await post(app, "/sessions", { puzzleId: "missing", state });
    expect(unknown.status).toBe(400);
    expect(((await unknown.json()) as { error: { code: string } }).error.code).toBe(
      "unknown-puzzle"
    );

    const tampered = await post(app, "/sessions", { puzzleId: "cube-2", state: `${state}x` });
    expect(tampered.status).toBe(400);
    expect(((await tampered.json()) as { error: { code: string } }).error.code).toBe(
      "invalid-payload"
    );
  });

  it("returns a typed 404 for an unknown session", async () => {
    const response = await testApp().request("/sessions/nothing");
    expect(response.status).toBe(404);
    expect(((await response.json()) as { error: { code: string } }).error.code).toBe("not-found");
  });

  it("evicts the oldest session at capacity", async () => {
    const app = testApp(2);
    for (const id of ["one", "two", "three"]) {
      await post(app, "/sessions", { puzzleId: "cube-2", sessionId: id, state });
    }
    expect((await app.request("/sessions/one")).status).toBe(404);
    expect((await app.request("/sessions/three")).status).toBe(200);
  });

  it("returns a verified solve result and an honest unsupported result", async () => {
    const app = testApp();
    const solved = await post(app, "/solve", { puzzleId: "cube-2", state });
    expect(await solved.json()).toEqual({ kind: "solved", moves: [] });

    const megaminx = buildPuzzle("megaminx", { kind: "fixed" });
    const unsupported = await post(app, "/solve", {
      puzzleId: "megaminx",
      state: serializeState(megaminx, solvedState(megaminx))
    });
    const result = (await unsupported.json()) as { kind: string };
    expect(result.kind).toBe("unsupported");
  });
});
