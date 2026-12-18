import type { TFunction } from 'i18next';
import type { BlockKey } from '../curriculum/types';
import { BLOCK_TYPE, CATEGORY_OF, CATEGORY_ORDER } from './keys';

type JsonBlock = Record<string, unknown>;

const shadowNum = (n: number) => ({ shadow: { type: 'rk_num', fields: { NUM: n } } });
const shadowSensor = (s = 'pathAhead') => ({ shadow: { type: 'rk_cond_sensor', fields: { SENSOR: s } } });

const DEFAULT_INPUTS: Partial<Record<BlockKey, JsonBlock>> = {
  forwardN: { N: shadowNum(2) },
  repeat: { N: shadowNum(3) },
  if: { COND: shadowSensor() },
  ifElse: { COND: shadowSensor() },
  fd: { N: shadowNum(100) },
  turn: { N: shadowNum(90) },
  callP: { ARG: shadowNum(3) },
  set: { VALUE: shadowNum(0) },
  change: { VALUE: shadowNum(1) },
};

function block(key: BlockKey): JsonBlock {
  const inputs = DEFAULT_INPUTS[key];
  return { kind: 'block', type: BLOCK_TYPE[key], ...(inputs ? { inputs } : {}) };
}

/** Flat flyout for small toolboxes, categories otherwise. Comparison condition appears when variables + if are both available. */
export function buildToolbox(keys: BlockKey[], t: TFunction): JsonBlock {
  const has = (k: BlockKey) => keys.includes(k);
  const wantsCmp = (has('if') || has('ifElse')) && (has('change') || has('set'));
  const grouped = CATEGORY_ORDER.map((cat) => {
    const contents: JsonBlock[] = keys.filter((k) => CATEGORY_OF[k] === cat).map(block);
    if (cat === 'cond' && wantsCmp) contents.push({ kind: 'block', type: 'rk_cond_cmp' });
    return { cat, contents };
  }).filter((g) => g.contents.length > 0);

  if (keys.length <= 7 || grouped.length === 1) {
    return { kind: 'flyoutToolbox', contents: grouped.flatMap((g) => g.contents) };
  }
  return {
    kind: 'categoryToolbox',
    contents: grouped.map((g) => ({
      kind: 'category',
      name: t(`blocks.categories.${g.cat}`),
      categorystyle: `rk_${g.cat === 'fn' ? 'fn' : g.cat}`,
      contents: g.contents,
    })),
  };
}
