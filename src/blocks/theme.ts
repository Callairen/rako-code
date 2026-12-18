import * as Blockly from 'blockly/core';

/** Block colours (white text, WCAG AA on each; see scripts/contrast.mjs). */
export const BLOCK_COLORS = {
  move: '#1760B0',
  loop: '#0B7D63',
  cond: '#B8432F',
  draw: '#7B4FC4',
  fn: '#A8326F',
  variable: '#8A5300',
  math: '#4A6480',
} as const;

const style = (c: string) => ({ colourPrimary: c, colourSecondary: c, colourTertiary: c });

let theme: Blockly.Theme | null = null;
/** Friendly zelos-style theme: soft rounded blocks, no visible outline (tertiary colour == fill). */
export function rakoTheme(): Blockly.Theme {
  theme ??= Blockly.Theme.defineTheme('rako', {
    name: 'rako',
    base: Blockly.Themes.Zelos,
    blockStyles: Object.fromEntries(Object.entries(BLOCK_COLORS).map(([k, c]) => [`rk_${k}`, style(c)])),
    categoryStyles: Object.fromEntries(
      Object.entries(BLOCK_COLORS).map(([k, c]) => [`rk_${k}`, { colour: c }]),
    ),
    componentStyles: {
      workspaceBackgroundColour: '#F2FAFF',
      toolboxBackgroundColour: '#E3F4FF',
      toolboxForegroundColour: '#12324F',
      flyoutBackgroundColour: '#E3F4FF',
      flyoutForegroundColour: '#12324F',
      flyoutOpacity: 0.97,
      scrollbarColour: '#8ED6FB',
      scrollbarOpacity: 0.7,
      insertionMarkerColour: '#12324F',
      insertionMarkerOpacity: 0.25,
      markerColour: '#FFD45E',
      cursorColour: '#12324F',
    },
    fontStyle: { family: 'Nunito, system-ui, sans-serif', weight: '800', size: 14 },
  });
  return theme;
}
