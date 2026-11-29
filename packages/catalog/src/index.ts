import { buildPuzzle, type Puzzle, type PuzzleFamily, type PuzzleSize } from "@twisty/cube-core";

export interface CatalogEntry {
  readonly id: string;
  readonly name: string;
  readonly family: PuzzleFamily;
  readonly size: PuzzleSize;
  readonly minSize: number;
  readonly maxSize: number;
  readonly notation: string;
  readonly solvable: boolean;
  readonly maxInteractive: number;
}

export const CATALOG: readonly CatalogEntry[] = Object.freeze([
  {
    id: "cube-2",
    name: "2×2 cube",
    family: "cube",
    size: { kind: "cube", n: 2 },
    minSize: 2,
    maxSize: 2,
    notation: "face turns",
    solvable: true,
    maxInteractive: 2
  },
  {
    id: "cube-3",
    name: "3×3 cube",
    family: "cube",
    size: { kind: "cube", n: 3 },
    minSize: 3,
    maxSize: 3,
    notation: "face turns",
    solvable: true,
    maxInteractive: 3
  },
  {
    id: "cube-n",
    name: "N×N cube",
    family: "cube",
    size: { kind: "cube", n: 4 },
    minSize: 2,
    maxSize: 64,
    notation: "face turns",
    solvable: false,
    maxInteractive: 12
  },
  {
    id: "cuboid",
    name: "Cuboid",
    family: "cuboid",
    size: { kind: "cuboid", a: 2, b: 2, c: 4 },
    minSize: 2,
    maxSize: 12,
    notation: "face turns on square axes",
    solvable: false,
    maxInteractive: 6
  },
  {
    id: "megaminx",
    name: "Megaminx",
    family: "megaminx",
    size: { kind: "fixed" },
    minSize: 1,
    maxSize: 1,
    notation: "pentagonal face turns",
    solvable: false,
    maxInteractive: 1
  },
  {
    id: "pyraminx",
    name: "Pyraminx",
    family: "pyraminx",
    size: { kind: "fixed" },
    minSize: 1,
    maxSize: 1,
    notation: "triangular face turns",
    solvable: false,
    maxInteractive: 1
  },
  {
    id: "skewb",
    name: "Skewb",
    family: "skewb",
    size: { kind: "fixed" },
    minSize: 1,
    maxSize: 1,
    notation: "corner turns",
    solvable: false,
    maxInteractive: 1
  }
]);

export type RequestedSize = number | readonly [number, number, number];

export function getEntry(id: string): CatalogEntry | undefined {
  return CATALOG.find((entry) => entry.id === id);
}

function assertInRange(entry: CatalogEntry, value: number): void {
  if (!Number.isInteger(value) || value < entry.minSize || value > entry.maxSize) {
    throw new RangeError(`${entry.id} size ${value} outside ${entry.minSize}..${entry.maxSize}`);
  }
}

export function resolveSize(entry: CatalogEntry, requested?: RequestedSize): PuzzleSize {
  if (entry.size.kind === "fixed") {
    return entry.size;
  }
  if (requested === undefined) {
    return entry.size;
  }
  if (entry.size.kind === "cube") {
    if (typeof requested !== "number") {
      throw new TypeError(`${entry.id} expects a single size`);
    }
    assertInRange(entry, requested);
    return { kind: "cube", n: requested };
  }
  if (typeof requested === "number") {
    throw new TypeError(`${entry.id} expects three side lengths`);
  }
  requested.forEach((side) => assertInRange(entry, side));
  return { kind: "cuboid", a: requested[0], b: requested[1], c: requested[2] };
}

export function buildFromCatalog(id: string, requested?: RequestedSize): Puzzle {
  const entry = getEntry(id);
  if (!entry) {
    throw new RangeError(`unknown puzzle ${id}`);
  }
  return buildPuzzle(entry.family, resolveSize(entry, requested));
}
