# Architecture

```
src/
  engine/       pure interpreter: Program AST → RunResult (no DOM, no eval)
  curriculum/   54 levels + 6 quizzes as data, unlock rules, fish rewards
  progression/  pure state machine: applyLevelResult / applyQuizResult → { state, rewards }
  persistence/  Zod schemas, migrations, Save Code (RC1.<deflate>.<crc>), repositories
  blocks/       Blockly: block definitions, theme, toolbox, workspace⇄AST
  stage/        SVG renderer that replays an engine trace
  mascot/ art/ avatar/   original SVG art (lineless)
  store/        Zustand app store (profile, settings, repository wiring)
  pages/ ui/    React routes and shared components
  i18n/         Indonesian + English dictionaries, level text
```

## Data flow
1. The child arranges Blockly blocks. `workspaceToProgram` converts them to a **Program AST** (statements carry their Blockly block id for highlighting).
2. `runProgram(level, program)` interprets the AST deterministically (seeded PRNG for random fish, 2000-step limit) and returns an outcome, a failure reason, a **trace** and statistics.
3. `Stage` replays the trace as animation; `Play` highlights the executing block.
4. On success `applyLevelResult` (pure) computes stars, XP, shells, streak, missions, badges and fish. The result id makes it idempotent.
5. The store saves the profile through `ResilientRepository` (IndexedDB, falling back to memory when storage is full or blocked).

## Why a pure engine
It is testable without a browser (`tests/engine.test.ts`), and `tests/curriculum.test.ts` runs every level's reference solution through it, so a broken level cannot ship.

## Routing
Hash routing (`#/map`) so static hosting such as GitHub Pages needs no rewrites. Routes are lazy-loaded; Blockly lives in its own chunk.

## Test seams
`runProgram`, `applyLevelResult`, `encodeSaveCode/decodeSaveCode`. E2E tests may set `window.__RAKO_TEST__` before load to expose the editor (`window.__rakoEditor`).
