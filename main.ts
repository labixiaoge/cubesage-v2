// CubeSage v2 — Plan B: Kociemba two-phase (the kit's cubejs port, MIT, plus
// an extra TwistFlip pruning table) searched from six views of each cube
// (three axes times original/inverse, sym.mjs), fixed node budget per view.
// Deterministic: every budget is a node count, never the clock; no Date, no
// Math.random anywhere in the solve path — two runs of this program produce
// byte-identical solution.txt files (verified locally).
// Runs under Node 22 with erasable-syntax TypeScript only; standard library only.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables } from './twophase.mjs';
import { solveCube } from './solver.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
initTables();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  const moves = solveCube(cube);
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), moves.map(moveName).join(' ') + '\n');
}
