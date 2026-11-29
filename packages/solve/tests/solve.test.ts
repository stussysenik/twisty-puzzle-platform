import { describe, expect, it } from "vitest";
import { CATALOG } from "@twisty/catalog";
import { applySequence, buildPuzzle, isSolved, scramble, solvedState } from "@twisty/cube-core";
import { SUPPORT_MATRIX, solve } from "../src/index";

const two = buildPuzzle("cube", { kind: "cube", n: 2 });
const three = buildPuzzle("cube", { kind: "cube", n: 3 });
const megaminx = buildPuzzle("megaminx", { kind: "fixed" });

describe("solve support matrix", () => {
  it("matches catalog solve flags", () => {
    expect(SUPPORT_MATRIX).toEqual(
      CATALOG.filter((entry) => entry.solvable).map((entry) => entry.id)
    );
  });

  it("returns unsupported without a move sequence", () => {
    const result = solve(megaminx, solvedState(megaminx));
    expect(result.kind).toBe("unsupported");
    if (result.kind === "unsupported") {
      expect(result.reason.length).toBeGreaterThan(0);
    }
  });
});

describe("2x2 exact solver", () => {
  it("solves an already solved cube with no moves", () => {
    const result = solve(two, solvedState(two));
    expect(result).toEqual({ kind: "solved", moves: [] });
  });

  it.each([1, 7, 42])("solves a scrambled cube with seed %i", (seed) => {
    const state = applySequence(two, solvedState(two), scramble(two, 6, seed));
    expect(isSolved(two, state)).toBe(false);
    const result = solve(two, state, { maxDurationMs: 15000 });
    expect(result.kind).toBe("solved");
    if (result.kind === "solved") {
      expect(isSolved(two, applySequence(two, state, result.moves))).toBe(true);
    }
  }, 30000);

  it("reports timeout instead of a partial answer", () => {
    const state = applySequence(two, solvedState(two), scramble(two, 6, 3));
    const result = solve(two, state, { maxDurationMs: 0 });
    expect(result.kind).toBe("error");
  });
});

describe("3x3 exact solver", () => {
  it("solves a scrambled cube with a verified sequence", () => {
    const state = applySequence(three, solvedState(three), scramble(three, 8, 11));
    expect(isSolved(three, state)).toBe(false);
    const result = solve(three, state, { maxDurationMs: 30000 });
    expect(result.kind).toBe("solved");
    if (result.kind === "solved") {
      expect(isSolved(three, applySequence(three, state, result.moves))).toBe(true);
    }
  }, 90000);
});
