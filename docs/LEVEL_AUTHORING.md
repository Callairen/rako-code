# Authoring levels

Levels live in `src/curriculum/levels/w1.ts … w6.ts` as data. Programs are written in a small text DSL.

```ts
level({
  world: 2, index: 4, type: 'build', concepts: ['loops'],
  spec: grid(['S....', '.###.', '....N']),
  toolbox: ['forward', 'left', 'right', 'collect', 'repeat'],
  solution: 'rep 4 { F C }', optimal: 3, budget: 7,
})
```

## Grid characters
`#` wall · `.` path · `S` start · `N` nest · `F` fish · `G` glowing fish.
`randomFish` scatters fish by seed; `goalFish: 'glow'` makes only glowing fish count; `dark: true` hides far cells.

## DSL
`F` forward · `FN <e>` forward n · `L` / `R` turn · `C` collect · `rep N { … }` · `until { … }` (until at the nest) ·
`if cond { … } else { … }` · `def A [p] { … }` / `call A [e]` · `set|add v e` · `fd e` · `turn e` · `color c` · `pen up|down`.
Conditions: `pathAhead noPathAhead pathLeft pathRight fishHere glowFishHere`, or `count==2`. Variables: `$count $size $step`; parameter: `@p`.

## Canvas (drawing) levels
`canvas({ target: 'rep 4 { fd 80 turn 90 }' })`: the hidden target is itself a DSL program; the child's drawing is compared by sampled segments (tolerance 6), not pixels.

## Required for every level
- `solution` that solves it, and `optimal` (block count of the best solution). `budget` is optional.
- Text: add `goal` and `hint` under `level.<id>` in `src/i18n/content/levels.id.ts` **and** `levels.en.ts`.
- Run `npm test`: the curriculum suite verifies solvability, block budgets, toolbox coverage and unlock order.

## Difficulty guide
Easy ≤ 7 blocks, small toolbox; Medium adds a budget; Hard is optional (crown) and may combine concepts.
