// CubeSage v2 — cube symmetries: relabelling a cube so the kit two-phase
// solver searches a different phase-1 subgroup, and the inverse cube.
//
// Why this helps: the kit solver's phase 1 only targets the subgroup
// <U,R2,F2,D,L2,B2> (the UD axis). min2phase's published idea is to also try
// the other two axes, <U2,R,F2,D2,L,B2> (RL) and <U2,R2,F,D2,L2,B> (FB), and
// the inverse state — each gives different phase-1 solutions, and the
// shortest total wins. No min2phase code is used here (that repo carries no
// licence file, so nothing was copied); the relabelling below is written
// from the geometry, and verified by the intertwining test (see STATUS.md).
//
// How a relabelling works: a whole-cube rotation moves face F to face rho(F).
// It induces (a) a permutation pi of the 54 facelet positions and (b) a
// renaming rho of the face colours. The relabelled state is
//   s'[p] = rho(s[pi^-1(p)]):
// the sticker that sat at pi^-1(p) moves to p and its colour is renamed by
// rho, so the centres come home and the result is a genuine cube state (a
// bare position permutation would move the centres and is NOT a state).
// If S' solves the relabelled cube, then rho^-1(S') — each move's face
// through rho^-1, power unchanged — solves the original cube. Verified by
// the intertwining identity Phi(solved . m) = solved . rho(m) for every face
// move m, and by replaying mapped-back solutions on the original cube.
//
// The inverse cube: solving inverse(c) with S_inv and inverting the move
// list (reverse order, invert each move) solves c. The inverse is built in
// cubie coordinates: cp'[cp[i]] = i, co'[cp[i]] = (-co[i]) mod 3, and the
// same for edges (eo is its own inverse mod 2).
import { Cube } from './cube.mjs';

const FACES = 'URFDLB';

// Facelet index from (position, normal) in Kociemba net convention. U: rows
// run B->F, columns L->R; R: rows U->D, columns F->B; F: rows U->D, columns
// L->R; D: rows F->B, columns L->R; L: rows U->D, columns B->F; B: rows U->D,
// columns R->L. Checked against the kit cube.mjs CORNER_FACELET tables.
function faceletIndex(px, py, pz, nx, ny, nz) {
  let face, row, col;
  if (ny === 1) { face = 0; row = pz + 1; col = px + 1; }
  else if (nx === 1) { face = 1; row = 1 - py; col = 1 - pz; }
  else if (nz === 1) { face = 2; row = 1 - py; col = px + 1; }
  else if (ny === -1) { face = 3; row = 1 - pz; col = px + 1; }
  else if (nx === -1) { face = 4; row = 1 - py; col = pz + 1; }
  else { face = 5; row = 1 - py; col = 1 - px; }
  return face * 9 + row * 3 + col;
}

// perm[newIndex] = oldIndex for a rotation M acting on (x, y, z).
function buildPerm(M) {
  const perm = new Array(54);
  const dirs = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  for (const [nx, ny, nz] of dirs) {
    for (let a = -1; a <= 1; a++) {
      for (let b = -1; b <= 1; b++) {
        let p;
        if (nx !== 0) p = [nx, a, b];
        else if (ny !== 0) p = [a, ny, b];
        else p = [a, b, nz];
        const oldIdx = faceletIndex(p[0], p[1], p[2], nx, ny, nz);
        const q = M(p[0], p[1], p[2]);
        const n2 = M(nx, ny, nz);
        perm[faceletIndex(q[0], q[1], q[2], n2[0], n2[1], n2[2])] = oldIdx;
      }
    }
  }
  return perm;
}

// Face map of a rotation: the normal of face f maps to the normal of face f'.
function faceMapOf(M) {
  const normals = [[0, 1, 0], [1, 0, 0], [0, 0, 1], [0, -1, 0], [-1, 0, 0], [0, 0, -1]];
  const map = new Array(6);
  for (let f = 0; f < 6; f++) {
    const n2 = M(...normals[f]);
    map[f] = normals.findIndex((n) => n[0] === n2[0] && n[1] === n2[1] && n[2] === n2[2]);
  }
  return map;
}

function makeRotation(name, M) {
  const perm = buildPerm(M);
  const faceMap = faceMapOf(M);
  const invFaceMap = new Array(6);
  for (let f = 0; f < 6; f++) invFaceMap[faceMap[f]] = f;
  // A move (face, power) maps to (faceMap[face], power): rotations preserve
  // clockwise. mapBack uses the inverse face map.
  const invMoveMap = new Array(18);
  for (let m = 0; m < 18; m++) invMoveMap[m] = invFaceMap[(m / 3) | 0] * 3 + (m % 3);
  const rhoLetter = {};
  for (let f = 0; f < 6; f++) rhoLetter[FACES[f]] = FACES[faceMap[f]];
  return {
    name,
    apply(cube) {
      const s = cube.toFacelets();
      const out = new Array(54);
      for (let i = 0; i < 54; i++) out[i] = rhoLetter[s[perm[i]]];
      const c = Cube.fromFacelets(out.join(''));
      if (c === null) throw new Error(`rotation ${name} produced no cube`);
      return c;
    },
    mapBack(moves) { return moves.map((m) => invMoveMap[m]); },
  };
}

// Identity (UD axis), rotZ (90 deg clockwise seen from F: UD axis -> RL axis),
// rotXi (90 deg counter-clockwise seen from R: UD axis -> FB axis).
export const IDENTITY = makeRotation('id', (x, y, z) => [x, y, z]);
export const ROT_Z = makeRotation('rotZ', (x, y, z) => [y, -x, z]);
export const ROT_XI = makeRotation('rotXi', (x, y, z) => [x, -z, y]);
export const ROTATIONS = [IDENTITY, ROT_Z, ROT_XI];

/** The inverse cube: solving inverse(c) and inverting the move list solves c. */
export function inverseCube(cube) {
  const c = new Cube();
  for (let i = 0; i < 8; i++) {
    c.cp[cube.cp[i]] = i;
    c.co[cube.cp[i]] = (3 - cube.co[i]) % 3;
  }
  for (let i = 0; i < 12; i++) {
    c.ep[cube.ep[i]] = i;
    c.eo[cube.ep[i]] = cube.eo[i];
  }
  return c;
}

/** Invert a move list: reverse order, invert each move (power 0<->2, 1 stays). */
export function invertMoves(moves) {
  return moves.map((m) => ((m / 3) | 0) * 3 + (m % 3 === 1 ? 1 : 2 - (m % 3))).reverse();
}
