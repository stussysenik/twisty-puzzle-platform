import {
  isSolved,
  solvedState,
  vecKey,
  type Puzzle,
  type PuzzleState,
  type Vec3
} from "@twisty/cube-core";

const FACTORIAL = [1, 1, 2, 6, 24, 120, 720, 5040] as const;
const MAX_DEPTH = 11;

interface CornerGeometry {
  readonly positions: readonly Vec3[];
  readonly slots: readonly (readonly number[])[];
  readonly posTargets: readonly (readonly number[])[];
  readonly slotTargets: readonly (readonly (readonly number[])[])[];
  readonly faces: readonly string[];
}

interface CornerState {
  readonly perm: readonly number[];
  readonly ori: readonly number[];
}

function rank(perm: readonly number[]): number {
  let value = 0;
  for (let index = 0; index < 8; index += 1) {
    let smaller = 0;
    for (let other = index + 1; other < 8; other += 1) {
      if (perm[other]! < perm[index]!) {
        smaller += 1;
      }
    }
    value += smaller * FACTORIAL[7 - index]!;
  }
  return value;
}

function unrank(value: number): number[] {
  let remainder = value;
  const available = [0, 1, 2, 3, 4, 5, 6, 7];
  const digits: number[] = [];
  for (let index = 7; index >= 0; index -= 1) {
    const factor = FACTORIAL[index]!;
    const digit = Math.floor(remainder / factor);
    remainder %= factor;
    digits.push(available.splice(digit, 1)[0]!);
  }
  return digits.toReversed();
}

function compare(a: Vec3, b: Vec3): number {
  return a.x - b.x || a.y - b.y || a.z - b.z;
}

function cornerGeometry(puzzle: Puzzle): CornerGeometry {
  const unique = new Map<string, Vec3>();
  for (const sticker of puzzle.stickers) {
    unique.set(vecKey(sticker.piece), sticker.piece);
  }
  const positions = [...unique.values()].toSorted(compare);
  const byKey = new Map(positions.map((piece, index) => [vecKey(piece), index] as const));
  const slots = positions.map((piece) =>
    puzzle.stickers
      .map((sticker, index) => ({ sticker, index }))
      .filter(({ sticker }) => vecKey(sticker.piece) === vecKey(piece))
      .map(({ index }) => index)
  );

  const posTargets: number[][] = [];
  const slotTargets: number[][][] = [];
  for (const move of puzzle.moves) {
    const targets: number[][] = [];
    const positionsAfter: number[] = [];
    for (const pieceSlots of slots) {
      const mapped = pieceSlots.map((source) => {
        const destination = move.permutation[source]!;
        const position = puzzle.stickers[destination]!.piece;
        const targetPosition = byKey.get(vecKey(position));
        if (targetPosition === undefined) {
          throw new Error("corner piece left the puzzle during a move");
        }
        const targetSlot = slots[targetPosition]!.indexOf(destination);
        return [targetPosition, targetSlot] as const;
      });
      targets.push(mapped.map(([, slot]) => slot));
      positionsAfter.push(mapped[0]![0]);
    }
    slotTargets.push(targets);
    posTargets.push(positionsAfter);
  }

  return { positions, slots, posTargets, slotTargets, faces: puzzle.moves.map((move) => move.faceId) };
}

function cornersOf(puzzle: Puzzle, state: PuzzleState, geometry: CornerGeometry): CornerState {
  const identities = new Map<string, number>();
  const solved = solvedState(puzzle);
  for (const pieceSlots of geometry.slots) {
    const key = pieceSlots
      .map((index) => solved.colors[index]!)
      .toSorted((a, b) => a - b)
      .join("");
    if (!identities.has(key)) {
      identities.set(key, identities.size);
    }
  }

  const perm: number[] = [];
  const ori: number[] = [];
  for (const pieceSlots of geometry.slots) {
    const colors = pieceSlots.map((index) => state.colors[index]!);
    perm.push(identities.get([...colors].toSorted((a, b) => a - b).join(""))!);
    ori.push(colors.findIndex((color) => color === 2 || color === 3));
  }
  return { perm, ori };
}

function oriCode(ori: readonly number[]): number {
  let code = 0;
  for (let index = 0; index < 8; index += 1) {
    code = code * 3 + (ori[index]! % 3);
  }
  return code;
}

function transition(
  state: CornerState,
  moveIndex: number,
  geometry: CornerGeometry
): CornerState {
  const perm = Array.from({ length: 8 }, () => 0);
  const ori = Array.from({ length: 8 }, () => 0);
  for (let position = 0; position < 8; position += 1) {
    const target = geometry.posTargets[moveIndex]![position]!;
    perm[target] = state.perm[position]!;
    ori[target] = geometry.slotTargets[moveIndex]![position]![state.ori[position]!]!;
  }
  return { perm, ori };
}

function buildOrientationDistances(geometry: CornerGeometry, start: number): Int16Array {
  const distances = new Int16Array(3 ** 8).fill(-1);
  const queue = [start];
  distances[start] = 0;
  for (let head = 0; head < queue.length; head += 1) {
    const current = queue[head]!;
    const digits = Array.from({ length: 8 }, () => 0);
    let value = current;
    for (let index = 7; index >= 0; index -= 1) {
      digits[index] = value % 3;
      value = Math.floor(value / 3);
    }
    for (let move = 0; move < geometry.faces.length; move += 1) {
      const next = Array.from({ length: 8 }, () => 0);
      for (let position = 0; position < 8; position += 1) {
        const target = geometry.posTargets[move]![position]!;
        next[target] = geometry.slotTargets[move]![position]![digits[position]!]!;
      }
      const code = oriCode(next);
      if (distances[code] === -1) {
        distances[code] = distances[current]! + 1;
        queue.push(code);
      }
    }
  }
  return distances;
}

function buildPermutationDistances(geometry: CornerGeometry, start: readonly number[]): Int16Array {
  const distances = new Int16Array(40320).fill(-1);
  const startRank = rank(start);
  const queue = [startRank];
  distances[startRank] = 0;
  for (let head = 0; head < queue.length; head += 1) {
    const current = queue[head]!;
    const perm = unrank(current);
    for (let move = 0; move < geometry.faces.length; move += 1) {
      const next = Array.from({ length: 8 }, () => 0);
      for (let position = 0; position < 8; position += 1) {
        next[geometry.posTargets[move]![position]!] = perm[position]!;
      }
      const code = rank(next);
      if (distances[code] === -1) {
        distances[code] = distances[current]! + 1;
        queue.push(code);
      }
    }
  }
  return distances;
}

export function solveTwo(puzzle: Puzzle, state: PuzzleState, maxDurationMs: number): string[] | null {
  const started = Date.now();
  const geometry = cornerGeometry(puzzle);
  const goal = cornersOf(puzzle, solvedState(puzzle), geometry);
  const start = cornersOf(puzzle, state, geometry);
  const oriDistances = buildOrientationDistances(geometry, oriCode(goal.ori));
  const permDistances = buildPermutationDistances(geometry, goal.perm);
  const goalPerm = rank(goal.perm);
  const goalOri = oriCode(goal.ori);

  const heuristic = (current: CornerState): number =>
    Math.max(permDistances[rank(current.perm)]!, oriDistances[oriCode(current.ori)]!);

  const isGoal = (current: CornerState): boolean =>
    rank(current.perm) === goalPerm && oriCode(current.ori) === goalOri;

  let bound = heuristic(start);
  const path: number[] = [];

  while (bound <= MAX_DEPTH) {
    let expired = false;
    const seen = new Set<string>();

    const search = (current: CornerState, depth: number, previousFace: number): boolean => {
      if (Date.now() - started > maxDurationMs) {
        expired = true;
        return false;
      }
      const remaining = bound - depth;
      if (remaining < 0 || heuristic(current) > remaining) {
        return false;
      }
      if (isGoal(current)) {
        return true;
      }
      const key = `${rank(current.perm)}:${oriCode(current.ori)}:${remaining}`;
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);

      for (let move = 0; move < puzzle.moves.length; move += 1) {
        if (geometry.faces[move] === geometry.faces[previousFace ?? -1] && previousFace >= 0) {
          continue;
        }
        const next = transition(current, move, geometry);
        path.push(move);
        if (search(next, depth + 1, move)) {
          return true;
        }
        path.pop();
      }
      return false;
    };

    if (search(start, 0, -1)) {
      return path.map((index) => puzzle.moves[index]!.id);
    }
    if (expired) {
      return null;
    }
    bound += 1;
  }

  if (isSolved(puzzle, state)) {
    return [];
  }
  return null;
}
