import {
  generateCube,
  generateCuboid,
  generateMegaminx,
  generatePyraminx,
  generateSkewb,
  type GeneratedGeometry
} from "./generators";
import { distance, dot, rotate, round } from "./geometry";
import type {
  FaceDef,
  MoveDef,
  Puzzle,
  PuzzleFamily,
  PuzzleSize,
  StickerDef
} from "./types";
import { PuzzleError } from "./types";

export function signatureFor(family: PuzzleFamily, size: PuzzleSize): string {
  switch (size.kind) {
    case "cube":
      return `${family}:${size.n}`;
    case "cuboid":
      return `${family}:${size.a}x${size.b}x${size.c}`;
    case "fixed":
      return family;
  }
}

function geometryFor(family: PuzzleFamily, size: PuzzleSize): GeneratedGeometry {
  switch (family) {
    case "cube":
      if (size.kind !== "cube") {
        throw new PuzzleError("invalid-size", "cube family requires a cube size");
      }
      return generateCube(size.n);
    case "cuboid":
      if (size.kind !== "cuboid") {
        throw new PuzzleError("invalid-size", "cuboid family requires a cuboid size");
      }
      return generateCuboid(size.a, size.b, size.c);
    case "megaminx":
    case "pyraminx":
    case "skewb":
      if (size.kind !== "fixed") {
        throw new PuzzleError("invalid-size", `${family} family requires a fixed size`);
      }
      return family === "megaminx"
        ? generateMegaminx()
        : family === "pyraminx"
          ? generatePyraminx()
          : generateSkewb();
  }
}

function layerTolerance(stickers: readonly StickerDef[], normal: FaceDef["normal"]): number {
  const values = stickers.map((sticker) => round(dot(sticker.piece, normal), 3));
  const maximum = Math.max(...values);
  const next = Math.max(...values.filter((value) => value < maximum - 0.001));
  return Number.isFinite(next) ? (maximum - next) / 2 : 1;
}

function nearestFace(faces: readonly FaceDef[], normal: FaceDef["normal"]): FaceDef {
  let winner = faces[0];
  let best = -Infinity;
  for (const face of faces) {
    const alignment = dot(face.normal, normal);
    if (alignment > best) {
      best = alignment;
      winner = face;
    }
  }
  if (!winner) {
    throw new PuzzleError("geometry-error", "puzzle has no faces");
  }
  return winner;
}

export function derivePermutation(
  stickers: readonly StickerDef[],
  faces: readonly FaceDef[],
  axis: FaceDef,
  turns: 1 | -1 | 2 | -2
): Uint16Array {
  const angle = ((2 * Math.PI) / axis.sides) * turns;
  const tolerance = layerTolerance(stickers, axis.normal);
  const maximum = Math.max(...stickers.map((sticker) => dot(sticker.piece, axis.normal)));
  const selected = stickers
    .map((sticker, index) => ({ sticker, index }))
    .filter(({ sticker }) => dot(sticker.piece, axis.normal) > maximum - tolerance);

  const permutation = new Uint16Array(stickers.length);
  for (let index = 0; index < stickers.length; index += 1) {
    permutation[index] = index;
  }

  const assigned = new Set<number>();
  for (const { sticker, index } of selected) {
    const movedPosition = rotate(sticker.position, axis.normal, angle);
    const movedNormal = rotate(sticker.normal, axis.normal, angle);
    const targetFace = nearestFace(faces, movedNormal).id;

    let bestIndex = -1;
    let bestDistance = Infinity;
    for (const candidate of selected) {
      if (candidate.sticker.faceId !== targetFace || assigned.has(candidate.index)) {
        continue;
      }
      const gap = distance(movedPosition, candidate.sticker.position);
      if (gap < bestDistance) {
        bestDistance = gap;
        bestIndex = candidate.index;
      }
    }

    if (bestIndex < 0 || bestDistance > 0.001) {
      throw new PuzzleError(
        "geometry-error",
        `${axis.id} move has no matching destination for sticker ${index}`
      );
    }
    permutation[index] = bestIndex;
    assigned.add(bestIndex);
  }

  return permutation;
}

function moveId(axis: FaceDef, turns: 1 | -1 | 2 | -2): string {
  if (turns === -1) {
    return `${axis.id}'`;
  }
  if (turns === -2) {
    return `${axis.id}2'`;
  }
  return turns === 2 ? `${axis.id}2` : axis.id;
}

export function buildPuzzle(family: PuzzleFamily, size: PuzzleSize): Puzzle {
  const geometry = geometryFor(family, size);
  const moves: MoveDef[] = [];

  for (const axis of geometry.axes) {
    const turnValues =
      axis.sides === 3 ? ([1, -1] as const) : axis.sides === 4 ? ([1, -1, 2] as const) : ([1, -1, 2, -2] as const);
    for (const turns of turnValues) {
      moves.push({
        id: moveId(axis, turns),
        faceId: axis.id,
        turns,
        permutation: derivePermutation(geometry.stickers, geometry.faces, axis, turns)
      });
    }
  }

  return {
    signature: signatureFor(family, size),
    family,
    size,
    faces: geometry.faces,
    axes: geometry.axes,
    stickers: geometry.stickers,
    moves,
    solvedColors: Uint16Array.from(geometry.stickers.map((sticker) => sticker.color))
  };
}
