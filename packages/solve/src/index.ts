import { CATALOG } from "@twisty/catalog";
import { applySequence, isSolved, type Puzzle, type PuzzleState } from "@twisty/cube-core";
import { solveThree } from "./three";
import { solveTwo } from "./two";
import type { SolveOptions, SolveResult } from "./types";

export * from "./types";

export const SUPPORT_MATRIX: readonly string[] = Object.freeze(
  CATALOG.filter((entry) => entry.solvable).map((entry) => entry.id)
);

export function solve(
  puzzle: Puzzle,
  state: PuzzleState,
  options: SolveOptions = {}
): SolveResult {
  const maxDurationMs = options.maxDurationMs ?? 20000;
  const maxMoves = options.maxMoves ?? 24;

  if (state.signature !== puzzle.signature) {
    return { kind: "error", reason: "invalid-state", detail: "state declaration mismatch" };
  }

  let moves: string[] | null;
  if (puzzle.signature === "cube:2") {
    moves = solveTwo(puzzle, state, maxDurationMs);
  } else if (puzzle.signature === "cube:3") {
    moves = solveThree(puzzle, state, maxDurationMs);
  } else {
    return {
      kind: "unsupported",
      puzzle: puzzle.signature,
      reason: "no exact solver in the support matrix"
    };
  }

  if (moves === null) {
    return { kind: "error", reason: "timeout", detail: `solve exceeded ${maxDurationMs}ms` };
  }
  if (moves.length > maxMoves) {
    return {
      kind: "error",
      reason: "invalid-state",
      detail: `solution length ${moves.length} exceeds bound ${maxMoves}`
    };
  }

  const replayed = applySequence(puzzle, state, moves);
  if (!isSolved(puzzle, replayed)) {
    return { kind: "error", reason: "invalid-state", detail: "solution failed replay verification" };
  }
  return { kind: "solved", moves };
}
