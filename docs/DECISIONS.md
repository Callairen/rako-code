# Decisions and deviations

| Topic | Decision | Why |
| --- | --- | --- |
| Target directory | The empty working directory `D:\projek\rako` was used | none was specified |
| Audio | Web Audio synthesis instead of Howler | no audio files to license or download; smaller bundle |
| Keyboard navigation | Blockly 13's built-in navigation, not the plugin | the plugin targets Blockly 12 |
| TypeScript | pinned to 6.x | typescript-eslint does not support 7 yet |
| CSP | `<meta>` CSP injected at build time only | keeps the dev server working |
| Easy level size | "≤ 6 blocks / ≤ 4 types" relaxed to 7 blocks for draw levels, and ≤ 8 blocks / ≤ 6 types in worlds 5–6 | a square needs 7 blocks; later worlds need more tools |
| W2L8 | a ring path instead of a spiral | the spiral idea fits wall-following in world 3 |
| W5L1 | function "F R" instead of "turn around" | no U-turn block exists |
| Badge "Raja Hemat" | ★3 on all four optimise levels | the "5×" variant is impossible |
| Max learner level | 30 is practically out of reach (~2,400 XP total); daily missions add XP | formula is 25·n·(n+1) as specified |
| Jump test | taking the previous world's quiz opens the next world | reuses vetted questions |
| Predict options | lightweight `MiniBlocks` instead of read-only Blockly workspaces | speed and accessibility |
| Drafts | block drafts are in `localStorage`, profiles in IndexedDB | drafts are best-effort and small |
| Picture lock / PIN | SHA-256 + salt, described as light protection | shared-tablet convenience, not security |
| QR | drawn from the matrix as filled squares | the library's SVG uses strokes |
| Free canvas PNG | SVG serialised to canvas locally | no server, no dependency |
| E2E hook | `window.__RAKO_TEST__` exposes the editor | reliable tests without pixel-dragging; a real drag is not covered |
| Schema validation | Zod level/quiz validation runs in dev and tests only | keeps production start-up light (Lighthouse performance 0.97); the curriculum suite validates every level |
| Landing demo | Blockly loads lazily when the demo scrolls into view | the 875 KB editor chunk would otherwise block first paint |
| axe scope | the Blockly block canvas is excluded from axe | its own widget markup is third-party; the rest of every page is checked |
