import type { Puzzle, PuzzleState } from "./types";
import { PuzzleError } from "./types";

const VERSION = "TW1";

function checksum(payload: string): string {
  let hash = 0x811c9dc5;
  for (let index = 0; index < payload.length; index += 1) {
    hash ^= payload.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(36);
}

export function serializeState(puzzle: Puzzle, state: PuzzleState): string {
  if (state.signature !== puzzle.signature || state.colors.length !== puzzle.stickers.length) {
    throw new PuzzleError("declaration-mismatch", "cannot serialize a state for another puzzle");
  }
  const colors = Array.from(state.colors, (color) => color.toString(36)).join("");
  const payload = `${VERSION}.${JSON.stringify({ s: puzzle.signature, c: colors })}`;
  return `${payload}.${checksum(payload)}`;
}

export function deserializeState(puzzle: Puzzle, encoded: string): PuzzleState {
  const parts = encoded.split(".");
  if (parts.length !== 3 || parts[0] !== VERSION) {
    throw new PuzzleError("invalid-payload", "unrecognised state encoding");
  }
  const payload = `${parts[0]}.${parts[1]}`;
  if (checksum(payload) !== parts[2]) {
    throw new PuzzleError("invalid-payload", "state checksum mismatch");
  }

  let decoded: unknown;
  try {
    decoded = JSON.parse(parts[1] ?? "");
  } catch {
    throw new PuzzleError("invalid-payload", "state payload is not JSON");
  }
  if (typeof decoded !== "object" || decoded === null) {
    throw new PuzzleError("invalid-payload", "state payload must be an object");
  }
  const record = decoded as { s?: unknown; c?: unknown };
  if (typeof record.s !== "string" || typeof record.c !== "string") {
    throw new PuzzleError("invalid-payload", "state payload is missing fields");
  }
  if (record.s !== puzzle.signature) {
    throw new PuzzleError("declaration-mismatch", `state belongs to ${record.s}`);
  }
  if (record.c.length !== puzzle.stickers.length) {
    throw new PuzzleError("invalid-payload", "state sticker count does not match puzzle");
  }

  const colors = new Uint16Array(record.c.length);
  for (let index = 0; index < record.c.length; index += 1) {
    const value = Number.parseInt(record.c[index] ?? "", 36);
    if (!Number.isInteger(value) || value < 0 || value >= puzzle.faces.length) {
      throw new PuzzleError("invalid-payload", "state contains an unknown face colour");
    }
    colors[index] = value;
  }
  return { signature: puzzle.signature, colors };
}
