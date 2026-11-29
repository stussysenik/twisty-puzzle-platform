import type { MoveDef, Puzzle, PuzzleState } from "./types";
import { PuzzleError } from "./types";

export function solvedState(puzzle: Puzzle): PuzzleState {
  return { signature: puzzle.signature, colors: Uint16Array.from(puzzle.solvedColors) };
}

export function findMove(puzzle: Puzzle, moveId: string): MoveDef {
  const move = puzzle.moves.find((candidate) => candidate.id === moveId);
  if (!move) {
    throw new PuzzleError("unknown-move", `unknown move ${moveId} for ${puzzle.signature}`);
  }
  return move;
}

function assertMatching(puzzle: Puzzle, state: PuzzleState): void {
  if (state.signature !== puzzle.signature) {
    throw new PuzzleError(
      "declaration-mismatch",
      `state ${state.signature} does not match puzzle ${puzzle.signature}`
    );
  }
  if (state.colors.length !== puzzle.stickers.length) {
    throw new PuzzleError(
      "declaration-mismatch",
      `state has ${state.colors.length} stickers, puzzle has ${puzzle.stickers.length}`
    );
  }
}

export function applyMove(puzzle: Puzzle, state: PuzzleState, moveId: string): PuzzleState {
  assertMatching(puzzle, state);
  const move = findMove(puzzle, moveId);
  const colors = new Uint16Array(state.colors.length);
  for (let index = 0; index < state.colors.length; index += 1) {
    colors[move.permutation[index]!] = state.colors[index]!;
  }
  return { signature: state.signature, colors };
}

export function applySequence(
  puzzle: Puzzle,
  state: PuzzleState,
  moveIds: readonly string[]
): PuzzleState {
  return moveIds.reduce((current, moveId) => applyMove(puzzle, current, moveId), state);
}

export function isSolved(puzzle: Puzzle, state: PuzzleState): boolean {
  assertMatching(puzzle, state);
  for (let index = 0; index < state.colors.length; index += 1) {
    if (state.colors[index] !== puzzle.solvedColors[index]) {
      return false;
    }
  }
  return true;
}
