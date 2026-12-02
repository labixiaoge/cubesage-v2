// CubeSage solver driver (Plan B): six views of the same cube, keep the
// shortest solution. All budgets are node counts — deterministic, no clock,
// no randomness. The search itself is the kit's twophase.mjs (Kociemba
// two-phase as cubejs 1.3.2 implements it, MIT) plus the TwistFlip pruning
// table added in this entry; the multi-axis driver and the symmetries
// (sym.mjs) are hand-written for this entry.
import { solve } from './twophase.mjs';
import { ROTATIONS, inverseCube, invertMoves } from './sym.mjs';

/** Nodes spent per cube and per view on the continued search. 5M is the knee
 * of the curve on the practice set: 4M scores 728,407, 5M scores 738,336, and
 * 6M scores the same 738,336 — the extra million buys nothing, so it is not
 * spent (the grader's 60 s wall clock is the binding constraint). */
export const NODES_PER_VIEW = 5_000_000;
/** Longest solution the continued search accepts (21: the banked first solution is 21-22). */
export const MAX_LENGTH = 21;
/** The six views: three axes (UD, RL, FB) times original / inverse. */
export const VIEWS = ROTATIONS.flatMap((r) => [[r, false], [r, true]]);

export function solveCube(cube) {
  let best = null;
  for (const [r, inv] of VIEWS) {
    // 1. Bank a guaranteed solution for this view: the first solution of at
    // most 22 moves, exactly the house baseline's behaviour (cheap).
    const view = inv ? inverseCube(r.apply(cube)) : r.apply(cube);
    const first = solve(view, { maxLength: 22, first: true });
    let cand = r.mapBack(inv ? invertMoves(first.moves) : first.moves);
    if (best === null || cand.length < best.length) best = cand;
    // 2. Continued search: same solver, no `first`, fixed node budget; keep
    // the shortest solution found. If the budget runs out before any <=21
    // solution is found, `moves` is null and the banked solution stands.
    const cont = solve(view, { maxLength: MAX_LENGTH, nodes: NODES_PER_VIEW });
    if (cont.moves !== null) {
      const cand2 = r.mapBack(inv ? invertMoves(cont.moves) : cont.moves);
      if (cand2.length < best.length) best = cand2;
    }
  }
  // A valid solution always exists (the scramble itself is 16-18 moves), so
  // best is never null in practice; the empty array is only a defensive
  // fallback that keeps the output file well-formed.
  return best ?? [];
}
