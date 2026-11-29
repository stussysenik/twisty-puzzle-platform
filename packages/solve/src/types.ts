export type SolveResult =
  | { readonly kind: "solved"; readonly moves: readonly string[] }
  | { readonly kind: "unsupported"; readonly puzzle: string; readonly reason: string }
  | { readonly kind: "error"; readonly reason: "timeout" | "invalid-state"; readonly detail: string };

export interface SolveOptions {
  readonly maxDurationMs?: number;
  readonly maxMoves?: number;
}
