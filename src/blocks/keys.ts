import type { BlockKey } from '../curriculum/types';

/** Blockly block type for each toolbox key. */
export const BLOCK_TYPE: Record<BlockKey, string> = {
  forward: 'rk_forward',
  forwardN: 'rk_forward_n',
  left: 'rk_left',
  right: 'rk_right',
  collect: 'rk_collect',
  repeat: 'rk_repeat',
  untilNest: 'rk_until_nest',
  if: 'rk_if',
  ifElse: 'rk_if_else',
  fd: 'rk_fd',
  turn: 'rk_turn',
  color: 'rk_color',
  penUp: 'rk_pen_up',
  penDown: 'rk_pen_down',
  def: 'rk_def',
  defP: 'rk_def_p',
  call: 'rk_call',
  callP: 'rk_call_p',
  set: 'rk_set_var',
  change: 'rk_change_var',
  varGet: 'rk_var_get',
  paramGet: 'rk_param',
};

export type Category = 'move' | 'loop' | 'cond' | 'draw' | 'fn' | 'variable';
export const CATEGORY_OF: Record<BlockKey, Category> = {
  forward: 'move',
  forwardN: 'move',
  left: 'move',
  right: 'move',
  collect: 'move',
  repeat: 'loop',
  untilNest: 'loop',
  if: 'cond',
  ifElse: 'cond',
  fd: 'draw',
  turn: 'draw',
  color: 'draw',
  penUp: 'draw',
  penDown: 'draw',
  def: 'fn',
  defP: 'fn',
  call: 'fn',
  callP: 'fn',
  paramGet: 'fn',
  set: 'variable',
  change: 'variable',
  varGet: 'variable',
};
export const CATEGORY_ORDER: Category[] = ['move', 'draw', 'loop', 'cond', 'fn', 'variable'];
