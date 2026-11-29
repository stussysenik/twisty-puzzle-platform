export interface Vec3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export type PuzzleFamily = "cube" | "cuboid" | "megaminx" | "pyraminx" | "skewb";

export interface CubeSize {
  readonly kind: "cube";
  readonly n: number;
}

export interface CuboidSize {
  readonly kind: "cuboid";
  readonly a: number;
  readonly b: number;
  readonly c: number;
}

export interface FixedSize {
  readonly kind: "fixed";
}

export type PuzzleSize = CubeSize | CuboidSize | FixedSize;

export interface FaceDef {
  readonly id: string;
  readonly sides: number;
  readonly normal: Vec3;
  readonly center: Vec3;
}

export interface StickerDef {
  readonly faceId: string;
  readonly position: Vec3;
  readonly normal: Vec3;
  readonly piece: Vec3;
  readonly color: number;
}

export interface MoveDef {
  readonly id: string;
  readonly faceId: string;
  readonly turns: 1 | -1 | 2 | -2;
  readonly permutation: Uint16Array;
}

export interface Puzzle {
  readonly signature: string;
  readonly family: PuzzleFamily;
  readonly size: PuzzleSize;
  readonly faces: readonly FaceDef[];
  readonly axes: readonly FaceDef[];
  readonly stickers: readonly StickerDef[];
  readonly moves: readonly MoveDef[];
  readonly solvedColors: Uint16Array;
}

export interface PuzzleState {
  readonly signature: string;
  readonly colors: Uint16Array;
}

export type PuzzleErrorCode =
  | "invalid-size"
  | "unknown-move"
  | "declaration-mismatch"
  | "invalid-payload"
  | "geometry-error";

export class PuzzleError extends Error {
  readonly code: PuzzleErrorCode;

  constructor(code: PuzzleErrorCode, message: string) {
    super(message);
    this.name = "PuzzleError";
    this.code = code;
  }
}
