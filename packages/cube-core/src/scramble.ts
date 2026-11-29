import { findMove } from "./state";
import type { Puzzle } from "./types";
import { PuzzleError } from "./types";

function randomSource(seed: number): () => number {
  let state = seed >>> 0 || 0x9e3779b9;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 0x100000000;
  };
}

export function scramble(puzzle: Puzzle, length: number, seed: number): string[] {
  if (!Number.isInteger(length) || length < 1 || length > 100) {
    throw new PuzzleError("invalid-size", "scramble length must be between 1 and 100");
  }
  const next = randomSource(seed);
  const result: string[] = [];
  let previousFace = "";

  while (result.length < length) {
    const index = Math.floor(next() * puzzle.moves.length);
    const move = puzzle.moves[Math.min(index, puzzle.moves.length - 1)]!;
    if (move.faceId === previousFace) {
      continue;
    }
    findMove(puzzle, move.id);
    result.push(move.id);
    previousFace = move.faceId;
  }

  return result;
}
