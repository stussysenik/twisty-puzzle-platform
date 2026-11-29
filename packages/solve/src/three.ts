import Cube from "cubejs";
import { isSolved, vecKey, type Puzzle, type PuzzleState } from "@twisty/cube-core";

const COLOR_TO_FACE = ["L", "R", "D", "U", "B", "F"] as const;
const FACE_TO_AXIS: Record<string, string> = { U: "y+", D: "y-", R: "x+", L: "x-", F: "z+", B: "z-" };
const AXIS_TO_FACE: Record<string, string> = { "y+": "U", "y-": "D", "x+": "R", "x-": "L", "z+": "F", "z-": "B" };

let solverReady = false;

function ensureSolver(): void {
  if (!solverReady) {
    Cube.initSolver();
    solverReady = true;
  }
}

export function faceletsFromState(puzzle: Puzzle, state: PuzzleState): string {
  const byPosition = new Map(
    puzzle.stickers.map((sticker, index) => [vecKey(sticker.position), index] as const)
  );
  const letterAt = (x: number, y: number, z: number): string => {
    const index = byPosition.get(vecKey({ x, y, z }));
    if (index === undefined) {
      throw new Error("missing facelet position");
    }
    return COLOR_TO_FACE[state.colors[index]!] ?? "?";
  };

  const letters: string[] = [];
  const row = (axis: "U" | "R" | "F" | "D" | "L" | "B", r: number, c: number): void => {
    let point: { x: number; y: number; z: number };
    switch (axis) {
      case "U":
        point = { x: c - 1, y: 1.5, z: r - 1 };
        break;
      case "D":
        point = { x: c - 1, y: -1.5, z: 1 - r };
        break;
      case "F":
        point = { x: c - 1, y: 1 - r, z: 1.5 };
        break;
      case "B":
        point = { x: 1 - c, y: 1 - r, z: -1.5 };
        break;
      case "R":
        point = { x: 1.5, y: 1 - r, z: 1 - c };
        break;
      case "L":
        point = { x: -1.5, y: 1 - r, z: c - 1 };
        break;
    }
    letters.push(letterAt(point.x, point.y, point.z));
  };

  for (const face of ["U", "R", "F", "D", "L", "B"] as const) {
    for (let index = 0; index < 9; index += 1) {
      row(face, Math.floor(index / 3), index % 3);
    }
  }
  return letters.join("");
}

export function solutionToMoves(solution: string): string[] {
  return solution
    .trim()
    .split(/\s+/)
    .filter((token) => token.length > 0)
    .map((token) => {
      const face = FACE_TO_AXIS[token[0]!];
      if (!face) {
        throw new Error(`unsupported cubejs move ${token}`);
      }
      const suffix = token.slice(1);
      return `${face}${suffix === "'" ? "" : suffix === "2" ? "2" : "'"}`;
    });
}

export function solveThree(puzzle: Puzzle, state: PuzzleState, maxDurationMs: number): string[] | null {
  if (isSolved(puzzle, state)) {
    return [];
  }
  const started = Date.now();
  ensureSolver();
  if (Date.now() - started > maxDurationMs) {
    return null;
  }
  const cube = Cube.fromString(faceletsFromState(puzzle, state));
  const solution = cube.solve(22);
  if (Date.now() - started > maxDurationMs) {
    return null;
  }
  return solutionToMoves(solution);
}

export const faceMapping = { AXIS_TO_FACE, COLOR_TO_FACE };
