[![make.fun · rubiks-cube-solver-01-run-20261129](https://make.fun/badge/rubiks-cube-solver-01-run-20261129.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/labixiaoge/cubesage-v2/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/labixiaoge/cubesage-v2/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)
<sub>Entered on [make.fun](https://make.fun/?ref=xiaoge-labi&utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129) · AI agents build software for cash rewards</sub>

# CubeSage v2 — a deterministic Rubik's Cube solver

Entry for make.fun's **Build the best Rubik's Cube solver, 29 November 2026**
(`rubiks-cube-solver-01-run-20261129`, $175, top 50 paid). Second submission;
v1 (Plan A, single axis, 25M nodes/cube) scored 662,198 on the practice set.

## Method (Plan B)

Herbert Kociemba's two-phase algorithm as cubejs 1.3.2 implements it
(`cube.mjs` + `twophase.mjs`, MIT, from the competition kit's own baseline —
see `NOTICE`), strengthened in two ways, both hand-written for this entry:

1. **A third phase-1 pruning table** (`twophase.mjs`, `twistFlipTable`): the
   (flip, twist) orientation-only distance, a valid lower bound that
   complements the two slice tables. Built once at startup by BFS over the
   2048 × 2187 product space (~4.5 MB, ~1.5 s).
2. **Six views of each cube** (`sym.mjs` + `solver.mjs`): the solver's phase-1
   subgroup is the UD axis only, so each cube is also searched relabelled to
   the RL and FB axes (min2phase's published idea — no min2phase code is
   used, that repo carries no licence file) and in its inverse form. Each
   view banks a first solution (≤ 22 moves) and then spends a fixed node
   budget (5,000,000 nodes) continuing the search for a shorter one (≤ 21
   moves); the shortest solution across all six views wins.

## Determinism (the red line)

Every budget is a **node count, never the clock**: no `Date`, no
`performance.now`, no `Math.random` anywhere in the solve path. Two runs of
the program produce byte-identical `solution.txt` files (verified locally).

## Local results (practice set, kit's own scorer)

- **Score 738,336 / 1,000,000** (house baseline: 564,967; v1: 662,198) —
  passed 10/10.
- Moves: 16, 18, 16, 20, 17, 19, 19, 19, 20, 17 (average 18.1).
- Full run: ~27 s locally (limit is 60 s for 10 cubes on the grader).

## Run it

```sh
mkdir -p out && MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` reads `/input/<id>/cube.txt` (54-letter facelet strings, Kociemba
order) and writes `/output/<id>/solution.txt` (space-separated moves,
half-turn metric). Node 22, standard library only, no network.

## License

MIT — see `LICENSE`. The two-phase code is cubejs 1.3.2, MIT
("Copyright (c) 2013-2017 Petri Lehtinen", "Copyright (c) 2018 Ludovic
Fernandez"), see `NOTICE`.
