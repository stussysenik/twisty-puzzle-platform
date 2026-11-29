import { describe, expect, it } from "vitest";
import { CATALOG, buildFromCatalog, getEntry, resolveSize } from "../src/index";

describe("puzzle catalog", () => {
  it("exposes one stable identifier per puzzle", () => {
    const ids = CATALOG.map((entry) => entry.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      expect(id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(getEntry(id)).toBeDefined();
    }
  });

  it("keeps display names separate from identifiers", () => {
    expect(CATALOG.map((entry) => entry.id)).toEqual([
      "cube-2",
      "cube-3",
      "cube-n",
      "cuboid",
      "megaminx",
      "pyraminx",
      "skewb"
    ]);
  });

  it("declares solve support and notation for every entry", () => {
    for (const entry of CATALOG) {
      expect(typeof entry.solvable).toBe("boolean");
      expect(entry.notation.length).toBeGreaterThan(0);
      expect(entry.maxInteractive).toBeGreaterThan(0);
    }
    expect(CATALOG.filter((entry) => entry.solvable).map((entry) => entry.id)).toEqual([
      "cube-2",
      "cube-3"
    ]);
  });

  it("enforces the declared size range", () => {
    const cube = getEntry("cube-n")!;
    expect(resolveSize(cube, 5)).toEqual({ kind: "cube", n: 5 });
    expect(() => resolveSize(cube, 1)).toThrow(RangeError);
    expect(() => resolveSize(cube, 65)).toThrow(RangeError);
    const fixed = getEntry("megaminx")!;
    expect(resolveSize(fixed, 7)).toEqual({ kind: "fixed" });
  });

  it("builds the same puzzle declaration every client resolves", () => {
    for (const entry of CATALOG) {
      const puzzle = buildFromCatalog(entry.id);
      expect(puzzle.family).toBe(entry.family);
    }
    expect(buildFromCatalog("cube-n", 4).signature).toBe("cube:4");
  });
});
