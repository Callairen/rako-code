# Style guide

## The lineless rule
Nothing is outlined. Shapes are flat colour fills; depth comes from a darker or lighter shape underneath or on top. No `stroke`, no drop-shadow filters on art. `tests/assets.test.ts` fails the build if a stroke appears. Buttons, cards and chips use a solid `box-shadow` offset (a "shadow shape") instead of a border.

## Colour tokens (`src/styles/index.css`)
sky-50 `#F2FAFF` · sky-100 `#E3F4FF` · lagoon-200 `#BDE7FF` · lagoon-300 `#8ED6FB` · primary-500 `#2EA8F0` · deep-700 `#145FA8` · ink-900 `#12324F` · ink-600 `#4A6480` · coral-400 `#FF8A7A` · sun-300 `#FFD45E` · mint-400 `#43D3A6` · berry-400 `#FF6B8B`.

Text pairs checked by `scripts/contrast.mjs` (all AA): ink-900 on sky-50 12.5, ink-600 on sky-50 5.8, white on deep-700 6.5. Block colours all give > 5 with white text.

## Rako
White raccoon, grey mask, pink ears and cheeks. Palette in `src/mascot/palette.ts`; those colours are only used inside `src/mascot`, `src/avatar` and `src/art`. Poses: idle, wave, point, think, cheer, encourage, sleep, swim, celebrate, peek.

## Type
Fredoka (display) and Nunito (body), base 18 px, large-text setting 21 px.

## Motion
Short, springy, never required to understand a level. Reduced motion (system or Settings) removes loops and shortens playback.
