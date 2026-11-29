import { CATALOG, buildFromCatalog, getEntry, type RequestedSize } from "@twisty/catalog";
import { PuzzleError, deserializeState, findMove } from "@twisty/cube-core";
import { solve } from "@twisty/solve";
import { Hono } from "hono";
import { z } from "zod";
import {
  createMemoryStore,
  type SessionSize,
  type SessionStore,
  type StoredSession
} from "./store";

const sizeSchema = z.union([
  z.number().int(),
  z.tuple([z.number().int(), z.number().int(), z.number().int()])
]);

const sessionSchema = z.object({
  puzzleId: z.string().regex(/^[a-z0-9-]+$/),
  sessionId: z.string().regex(/^[a-z0-9-]+$/).optional(),
  size: sizeSchema.optional(),
  state: z.string().min(1),
  history: z.array(z.string()).max(500).default([])
});

export interface AppOptions {
  readonly baseUrl?: string;
  readonly store?: SessionStore;
}

function failure(code: string, message: string, status: number): Response {
  return Response.json({ error: { code, message } }, { status });
}

function validateRequest(input: unknown): z.infer<typeof sessionSchema> | Response {
  const parsed = sessionSchema.safeParse(input);
  if (!parsed.success) {
    return failure("invalid-payload", "request body failed validation", 400);
  }
  try {
    const entry = getEntry(parsed.data.puzzleId);
    if (!entry) {
      return failure("unknown-puzzle", `unknown puzzle ${parsed.data.puzzleId}`, 400);
    }
    const puzzle = buildFromCatalog(entry.id, parsed.data.size as RequestedSize | undefined);
    deserializeState(puzzle, parsed.data.state);
    for (const move of parsed.data.history) {
      findMove(puzzle, move);
    }
    return parsed.data;
  } catch (error) {
    if (error instanceof PuzzleError || error instanceof RangeError || error instanceof TypeError) {
      return failure("invalid-payload", error.message, 400);
    }
    throw error;
  }
}

export function createApp(options: AppOptions = {}): Hono {
  const baseUrl = options.baseUrl ?? "https://twisty.local";
  const store = options.store ?? createMemoryStore();
  const app = new Hono();

  app.get("/catalog", (context) => context.json(CATALOG));

  app.post("/sessions", async (context) => {
    const body: unknown = await context.req.json();
    const checked = validateRequest(body);
    if (checked instanceof Response) {
      return checked;
    }
    const sessionId = checked.sessionId ?? crypto.randomUUID();
    const session: StoredSession = {
      id: sessionId,
      puzzleId: checked.puzzleId,
      state: checked.state,
      history: checked.history,
      ...(checked.size === undefined ? {} : { size: checked.size as SessionSize })
    };
    store.create(session);
    return context.json({ id: sessionId, shareUrl: `${baseUrl}/s/${sessionId}` }, 201);
  });

  app.get("/sessions/:id", (context) => {
    const session = store.get(context.req.param("id"));
    if (!session) {
      return failure("not-found", "session does not exist", 404);
    }
    return context.json(session);
  });

  app.post("/solve", async (context) => {
    const body: unknown = await context.req.json();
    const checked = validateRequest(body);
    if (checked instanceof Response) {
      return checked;
    }
    const puzzle = buildFromCatalog(
      checked.puzzleId,
      checked.size as RequestedSize | undefined
    );
    const state = deserializeState(puzzle, checked.state);
    return context.json(solve(puzzle, state, { maxDurationMs: 30000 }));
  });

  app.onError((error, _context) => {
    console.error(error);
    return failure("internal-error", "request could not be completed", 500);
  });

  return app;
}

export const app = createApp();
