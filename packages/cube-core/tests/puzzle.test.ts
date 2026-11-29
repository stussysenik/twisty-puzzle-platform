import { describe, expect, it } from "vitest";
import {
  PuzzleError,
  applyMove,
  applySequence,
  buildPuzzle,
  deserializeState,
  isSolved,
  scramble,
  serializeState,
  solvedState
} from "../src/index";
import type { Puzzle } from "../src/index";

const puzzles: Puzzle[] = [
  buildPuzzle("cube", { kind: "cube", n: 2 }),
  buildPuzzle("cube", { kind: "cube", n: 4 }),
  buildPuzzle("cuboid", { kind: "cuboid", a: 2, b: 2, c: 4 }),
  buildPuzzle("megaminx", { kind: "fixed" }),
  buildPuzzle("pyraminx", { kind: "fixed" }),
  buildPuzzle("skewb", { kind: "fixed" })
];

describe("geometry-declared puzzles", () => {
  it("sizes cube and cuboid sticker counts from the declaration", () => {
    expect(puzzles[0]!.stickers).toHaveLength(6 * 2 * 2);
    expect(puzzles[1]!.stickers).toHaveLength(6 * 4 * 4);
    expect(puzzles[1]!.faces).toHaveLength(6);
    expect(puzzles[2]!.stickers).toHaveLength(2 * (2 * 2 + 2 * 4 + 4 * 2));
  });

  it("derives face and sticker counts for non-cubic families", () => {
    expect(puzzles[3]!.faces).toHaveLength(12);
    expect(puzzles[3]!.stickers).toHaveLength(132);
    expect(puzzles[4]!.faces).toHaveLength(4);
    expect(puzzles[4]!.stickers).toHaveLength(28);
    expect(puzzles[5]!.faces).toHaveLength(6);
    expect(puzzles[5]!.stickers).toHaveLength(54);
  });

  it("rejects a size outside the declared range", () => {
    expect(() => buildPuzzle("cube", { kind: "cube", n: 1 })).toThrowError(PuzzleError);
    expect(() => buildPuzzle("cuboid", { kind: "cuboid", a: 2, b: 3, c: 4 })).toThrowError(
      expect.objectContaining({ code: "invalid-size" })
    );
  });
});

describe("reversible deterministic moves", () => {
  for (const puzzle of puzzles) {
    describe(puzzle.signature, () => {
      it("inverse restores the solved state for every move", () => {
        for (const move of puzzle.moves) {
          const sides = puzzle.axes.find((axis) => axis.id === move.faceId)!.sides;
          const normalized = (turns: number): number => ((turns % sides) + sides) % sides;
          const needed = normalized(-move.turns);
          const inverse = puzzle.moves.find(
            (candidate) =>
              candidate.faceId === move.faceId && normalized(candidate.turns) === needed
          )!;
          const after = applyMove(puzzle, solvedState(puzzle), move.id);
          const restored = applyMove(puzzle, after, inverse.id);
          expect(isSolved(puzzle, restored), `${move.id} inverse`).toBe(true);
        }
      });

      it("returns to solved after one full face turn", () => {
        const sides = puzzle.axes[0]!.sides;
        for (const axis of puzzle.axes) {
          const after = applySequence(
            puzzle,
            solvedState(puzzle),
            Array.from({ length: sides }, () => axis.id)
          );
          expect(isSolved(puzzle, after), `${axis.id} x${sides}`).toBe(true);
        }
      });

      it("every permutation is a bijection", () => {
        for (const move of puzzle.moves) {
          const targets = Array.from(move.permutation).toSorted((a, b) => a - b);
          expect(targets).toEqual(Array.from({ length: puzzle.stickers.length }, (_, i) => i));
        }
      });

      it("rejects an unknown move without changing state", () => {
        const state = solvedState(puzzle);
        expect(() => applyMove(puzzle, state, "not-a-move")).toThrowError(
          expect.objectContaining({ code: "unknown-move" })
        );
        expect(isSolved(puzzle, state)).toBe(true);
      });

      it("replay is deterministic", () => {
        const ids = scramble(puzzle, 8, 1234);
        const first = applySequence(puzzle, solvedState(puzzle), ids);
        const second = applySequence(puzzle, solvedState(puzzle), ids);
        expect(Array.from(first.colors)).toEqual(Array.from(second.colors));
      });
    });
  }
});

describe("seeded scramble", () => {
  for (const puzzle of puzzles) {
    it(`${puzzle.signature} is reproducible without same-face neighbours`, () => {
      const first = scramble(puzzle, 12, 42);
      const second = scramble(puzzle, 12, 42);
      expect(first).toEqual(second);
      const faces = first.map((id) => puzzle.moves.find((move) => move.id === id)!.faceId);
      for (let index = 1; index < faces.length; index += 1) {
        expect(faces[index]).not.toBe(faces[index - 1]);
      }
    });
  }
});

describe("state serialization", () => {
  for (const puzzle of puzzles) {
    describe(puzzle.signature, () => {
      it("round trips a scrambled state", () => {
        const state = applySequence(puzzle, solvedState(puzzle), scramble(puzzle, 6, 7));
        const restored = deserializeState(puzzle, serializeState(puzzle, state));
        expect(Array.from(restored.colors)).toEqual(Array.from(state.colors));
      });

      it("rejects a tampered payload", () => {
        const encoded = serializeState(puzzle, solvedState(puzzle));
        const tampered = `${encoded.slice(0, -1)}${encoded.endsWith("a") ? "b" : "a"}`;
        expect(() => deserializeState(puzzle, tampered)).toThrowError(
          expect.objectContaining({ code: "invalid-payload" })
        );
      });
    });
  }

  it("rejects a state from a different declaration", () => {
    const small = buildPuzzle("cube", { kind: "cube", n: 2 });
    const large = buildPuzzle("cube", { kind: "cube", n: 3 });
    const encoded = serializeState(small, solvedState(small));
    expect(() => deserializeState(large, encoded)).toThrowError(
      expect.objectContaining({ code: "declaration-mismatch" })
    );
  });
});
