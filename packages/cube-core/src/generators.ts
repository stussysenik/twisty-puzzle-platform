import { add, cross, dot, lerp, normalize, scale, sub, vec } from "./geometry";
import type { FaceDef, StickerDef, Vec3 } from "./types";
import { PuzzleError } from "./types";

export interface GeneratedGeometry {
  readonly faces: readonly FaceDef[];
  readonly axes: readonly FaceDef[];
  readonly stickers: readonly StickerDef[];
}

function assertDimension(value: number, name: string): void {
  if (!Number.isInteger(value) || value < 2 || value > 64) {
    throw new PuzzleError("invalid-size", `${name} must be an integer between 2 and 64`);
  }
}

function gridFaces(a: number, b: number, c: number): FaceDef[] {
  return [
    { id: "x-", sides: 4, normal: vec(-1, 0, 0), center: vec(-a / 2, 0, 0) },
    { id: "x+", sides: 4, normal: vec(1, 0, 0), center: vec(a / 2, 0, 0) },
    { id: "y-", sides: 4, normal: vec(0, -1, 0), center: vec(0, -b / 2, 0) },
    { id: "y+", sides: 4, normal: vec(0, 1, 0), center: vec(0, b / 2, 0) },
    { id: "z-", sides: 4, normal: vec(0, 0, -1), center: vec(0, 0, -c / 2) },
    { id: "z+", sides: 4, normal: vec(0, 0, 1), center: vec(0, 0, c / 2) }
  ];
}

function gridStickers(a: number, b: number, c: number, faces: readonly FaceDef[]): StickerDef[] {
  const colorOf = new Map(faces.map((face, index) => [face.id, index]));
  const stickers: StickerDef[] = [];
  const offsets = [
    { face: "x-", normal: vec(-1, 0, 0), active: (i: number) => i === 0 },
    { face: "x+", normal: vec(1, 0, 0), active: (i: number) => i === a - 1 },
    { face: "y-", normal: vec(0, -1, 0), active: (_i: number, j: number) => j === 0 },
    { face: "y+", normal: vec(0, 1, 0), active: (_i: number, j: number) => j === b - 1 },
    { face: "z-", normal: vec(0, 0, -1), active: (_i: number, _j: number, k: number) => k === 0 },
    {
      face: "z+",
      normal: vec(0, 0, 1),
      active: (_i: number, _j: number, k: number) => k === c - 1
    }
  ];

  for (let i = 0; i < a; i += 1) {
    for (let j = 0; j < b; j += 1) {
      for (let k = 0; k < c; k += 1) {
        const piece = vec(i - (a - 1) / 2, j - (b - 1) / 2, k - (c - 1) / 2);
        for (const offset of offsets) {
          if (!offset.active(i, j, k)) {
            continue;
          }
          stickers.push({
            faceId: offset.face,
            position: add(piece, scale(offset.normal, 0.5)),
            normal: offset.normal,
            piece,
            color: colorOf.get(offset.face) ?? 0
          });
        }
      }
    }
  }
  return stickers;
}

export function generateCube(n: number): GeneratedGeometry {
  assertDimension(n, "cube size");
  const faces = gridFaces(n, n, n);
  return { faces, axes: faces, stickers: gridStickers(n, n, n, faces) };
}

export function generateCuboid(a: number, b: number, c: number): GeneratedGeometry {
  assertDimension(a, "width");
  assertDimension(b, "height");
  assertDimension(c, "depth");
  const faces = gridFaces(a, b, c);
  const axes = faces.filter((face) => {
    if (face.id === "x-" || face.id === "x+") {
      return b === c;
    }
    if (face.id === "y-" || face.id === "y+") {
      return a === c;
    }
    return a === b;
  });
  if (axes.length === 0) {
    throw new PuzzleError(
      "invalid-size",
      "this cuboid has no turnable axis: at least two side lengths must match"
    );
  }
  return { faces, axes, stickers: gridStickers(a, b, c, faces) };
}

export function generateSkewb(): GeneratedGeometry {
  const geometry = generateCube(3);
  const diagonals = [
    vec(1, 1, 1),
    vec(1, 1, -1),
    vec(1, -1, 1),
    vec(-1, 1, 1)
  ].map(normalize);
  const axes: FaceDef[] = diagonals.map((normal, index) => ({
    id: `diag-${index}`,
    sides: 3,
    normal,
    center: normal
  }));
  return { faces: geometry.faces, axes, stickers: geometry.stickers };
}

const PHI = (1 + Math.sqrt(5)) / 2;

function dodecahedronVertices(): Vec3[] {
  const vertices: Vec3[] = [];
  for (const x of [-1, 1]) {
    for (const y of [-1, 1]) {
      for (const z of [-1, 1]) {
        vertices.push(vec(x, y, z));
      }
    }
  }
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) {
      vertices.push(vec(0, s / PHI, t * PHI));
      vertices.push(vec(s / PHI, t * PHI, 0));
      vertices.push(vec(t * PHI, 0, s / PHI));
    }
  }
  return vertices.map(normalize);
}

function tetrahedronVertices(): Vec3[] {
  return [vec(1, 1, 1), vec(1, -1, -1), vec(-1, 1, -1), vec(-1, -1, 1)].map(normalize);
}

interface DiscoveredFace {
  readonly normal: Vec3;
  readonly offset: number;
  readonly vertices: readonly Vec3[];
}

function discoverFaces(vertices: readonly Vec3[], sides: number): DiscoveredFace[] {
  const found = new Map<string, DiscoveredFace>();

  for (let i = 0; i < vertices.length; i += 1) {
    for (let j = i + 1; j < vertices.length; j += 1) {
      for (let k = j + 1; k < vertices.length; k += 1) {
        const first = vertices[i]!;
        const second = vertices[j]!;
        const third = vertices[k]!;
        const normal = normalize(cross(sub(second, first), sub(third, first)));
        if (dot(normal, normal) < 0.5) {
          continue;
        }
        const offset = dot(normal, first);
        const onPlane = vertices.filter((vertex) => Math.abs(dot(normal, vertex) - offset) < 1e-6);
        if (onPlane.length !== sides) {
          continue;
        }
        const centroid = scale(onPlane.reduce(add, vec(0, 0, 0)), 1 / onPlane.length);
        const outward = dot(normal, centroid) < 0 ? scale(normal, -1) : normal;
        const coordinate = (value: number): string => {
          const rounded = Math.round(value * 1000) / 1000;
          return (rounded === 0 ? 0 : rounded).toFixed(3);
        };
        const key = `${coordinate(outward.x)},${coordinate(outward.y)},${coordinate(outward.z)}|${coordinate(Math.abs(offset))}`;
        if (!found.has(key)) {
          found.set(key, { normal: outward, offset: Math.abs(offset), vertices: onPlane });
        }
      }
    }
  }

  return [...found.values()];
}

function orderedFaceVertices(normal: Vec3, vertices: readonly Vec3[]): Vec3[] {
  const reference = Math.abs(normal.x) < 0.9 ? vec(1, 0, 0) : vec(0, 1, 0);
  const u = normalize(cross(reference, normal));
  const v = cross(normal, u);
  return [...vertices].sort((a, b) => {
    const angleA = Math.atan2(dot(a, v), dot(a, u));
    const angleB = Math.atan2(dot(b, v), dot(b, u));
    return angleA - angleB;
  });
}

function buildPolyhedron(
  vertices: readonly Vec3[],
  sides: number,
  prefix: string
): GeneratedGeometry {
  const discovered = discoverFaces(vertices, sides);
  if (discovered.length === 0) {
    throw new PuzzleError("geometry-error", "no faces discovered for polyhedron");
  }
  const outermost = Math.max(...discovered.map((face) => face.offset));
  const shell = discovered.filter((face) => Math.abs(face.offset - outermost) < 1e-6);

  const faces: FaceDef[] = shell.map((face, index) => ({
    id: `${prefix}-${index}`,
    sides,
    normal: face.normal,
    center: scale(face.normal, face.offset)
  }));
  const stickers: StickerDef[] = [];

  shell.forEach((face, faceIndex) => {
    const corners = orderedFaceVertices(face.normal, face.vertices);
    const centerPoint = scale(face.normal, face.offset);
    const faceId = faces[faceIndex]!.id;
    stickers.push({
      faceId,
      position: centerPoint,
      normal: face.normal,
      piece: centerPoint,
      color: faceIndex
    });

    for (const corner of corners) {
      stickers.push({
        faceId,
        position: lerp(centerPoint, corner, 0.72),
        normal: face.normal,
        piece: corner,
        color: faceIndex
      });
    }

    for (let index = 0; index < corners.length; index += 1) {
      const first = corners[index]!;
      const second = corners[(index + 1) % corners.length]!;
      const midDirection = normalize(add(first, second));
      const middle = scale(midDirection, face.offset / dot(midDirection, face.normal));
      stickers.push({
        faceId,
        position: lerp(centerPoint, middle, 0.55),
        normal: face.normal,
        piece: middle,
        color: faceIndex
      });
    }
  });

  return { faces, axes: faces, stickers };
}

export function generateMegaminx(): GeneratedGeometry {
  return buildPolyhedron(dodecahedronVertices(), 5, "face");
}

export function generatePyraminx(): GeneratedGeometry {
  return buildPolyhedron(tetrahedronVertices(), 3, "face");
}
