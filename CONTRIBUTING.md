# Contributing

Thank you for helping children learn to code!

## Setup
```bash
npm install
npm run dev        # http://localhost:5173
```
Node 22 or newer (see `.nvmrc`).

## Before you open a pull request
```bash
npm run lint && npm run typecheck && npm test && npm run build
npm run e2e        # optional locally, required in CI
```

## Rules of the house
- **Code in English** (identifiers, comments, file names). **UI text in `src/i18n`** (Indonesian and English), never in components.
- **Lineless art:** no `stroke` anywhere. `tests/assets.test.ts` enforces this.
- **Original assets only.** Libraries and fonts must be MIT, Apache-2.0 or OFL.
- **Accessible by default:** keyboard reachable, labelled, AA contrast, respects reduced motion.
- **No tracking, no accounts, no network calls** for learners.

## Adding a level
See [`docs/LEVEL_AUTHORING.md`](docs/LEVEL_AUTHORING.md). Every level needs a reference solution; `tests/curriculum.test.ts` runs it through the engine.

## Commit messages
Short imperative subject, for example `Add world 3 maze level`.
