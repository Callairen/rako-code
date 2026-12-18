import * as Blockly from 'blockly/core';
import type { TFunction } from 'i18next';
import { BUBBLE_COLORS, FN_NAMES, SENSOR_NAMES, VAR_NAMES } from '../engine/types';

type Opts = [string, string][];

/** Registers Rako's custom blocks. Call again after a language change (labels come from i18n). */
export function defineBlocks(t: TFunction): void {
  const sensors: Opts = SENSOR_NAMES.map((s) => [t(`blocks.sensor.${s}`), s]);
  const vars: Opts = VAR_NAMES.map((v) => [t(`blocks.var.${v}`), v]);
  const fns: Opts = FN_NAMES.map((f) => [t('blocks.fnName', { name: f }), f]);
  const colors: Opts = BUBBLE_COLORS.map((c) => [t(`blocks.colors.${c}`), c]);
  const ops: Opts = [
    ['=', '=='],
    ['<', '<'],
    ['>', '>'],
    ['≤', '<='],
    ['≥', '>='],
  ];
  const num = (name: string) => ({ type: 'input_value', name, check: 'Number' });
  const stack = { previousStatement: null, nextStatement: null };

  Blockly.common.defineBlocksWithJsonArray([
    { type: 'rk_forward', message0: t('blocks.forward'), ...stack, style: 'rk_move' },
    {
      type: 'rk_forward_n',
      message0: t('blocks.forwardN'),
      args0: [num('N')],
      inputsInline: true,
      ...stack,
      style: 'rk_move',
    },
    { type: 'rk_left', message0: t('blocks.left'), ...stack, style: 'rk_move' },
    { type: 'rk_right', message0: t('blocks.right'), ...stack, style: 'rk_move' },
    { type: 'rk_collect', message0: t('blocks.collect'), ...stack, style: 'rk_move' },
    {
      type: 'rk_repeat',
      message0: t('blocks.repeat'),
      args0: [num('N')],
      message1: '%1',
      args1: [{ type: 'input_statement', name: 'DO' }],
      inputsInline: true,
      ...stack,
      style: 'rk_loop',
    },
    {
      type: 'rk_until_nest',
      message0: t('blocks.untilNest'),
      message1: '%1',
      args1: [{ type: 'input_statement', name: 'DO' }],
      ...stack,
      style: 'rk_loop',
    },
    {
      type: 'rk_if',
      message0: t('blocks.if'),
      args0: [{ type: 'input_value', name: 'COND', check: 'Boolean' }],
      message1: '%1',
      args1: [{ type: 'input_statement', name: 'DO' }],
      inputsInline: true,
      ...stack,
      style: 'rk_cond',
    },
    {
      type: 'rk_if_else',
      message0: t('blocks.if'),
      args0: [{ type: 'input_value', name: 'COND', check: 'Boolean' }],
      message1: '%1',
      args1: [{ type: 'input_statement', name: 'DO' }],
      message2: t('blocks.else'),
      message3: '%1',
      args3: [{ type: 'input_statement', name: 'ELSE' }],
      inputsInline: true,
      ...stack,
      style: 'rk_cond',
    },
    {
      type: 'rk_cond_sensor',
      message0: '%1',
      args0: [{ type: 'field_dropdown', name: 'SENSOR', options: sensors }],
      output: 'Boolean',
      style: 'rk_cond',
    },
    {
      type: 'rk_cond_cmp',
      message0: '%1 %2 %3',
      args0: [
        { type: 'field_dropdown', name: 'VAR', options: vars },
        { type: 'field_dropdown', name: 'OP', options: ops },
        { type: 'field_number', name: 'NUM', value: 1, min: -999, max: 999, precision: 1 },
      ],
      output: 'Boolean',
      style: 'rk_cond',
    },
    {
      type: 'rk_fd',
      message0: t('blocks.fd'),
      args0: [num('N')],
      inputsInline: true,
      ...stack,
      style: 'rk_draw',
    },
    {
      type: 'rk_turn',
      message0: t('blocks.turn'),
      args0: [num('N')],
      inputsInline: true,
      ...stack,
      style: 'rk_draw',
    },
    {
      type: 'rk_color',
      message0: t('blocks.color'),
      args0: [{ type: 'field_dropdown', name: 'COLOR', options: colors }],
      ...stack,
      style: 'rk_draw',
    },
    { type: 'rk_pen_up', message0: t('blocks.penUp'), ...stack, style: 'rk_draw' },
    { type: 'rk_pen_down', message0: t('blocks.penDown'), ...stack, style: 'rk_draw' },
    {
      type: 'rk_def',
      message0: t('blocks.def'),
      args0: [{ type: 'field_dropdown', name: 'NAME', options: fns }],
      message1: '%1',
      args1: [{ type: 'input_statement', name: 'STACK' }],
      style: 'rk_fn',
    },
    {
      type: 'rk_def_p',
      message0: t('blocks.defP'),
      args0: [{ type: 'field_dropdown', name: 'NAME', options: fns }],
      message1: '%1',
      args1: [{ type: 'input_statement', name: 'STACK' }],
      style: 'rk_fn',
    },
    {
      type: 'rk_call',
      message0: t('blocks.call'),
      args0: [{ type: 'field_dropdown', name: 'NAME', options: fns }],
      ...stack,
      style: 'rk_fn',
    },
    {
      type: 'rk_call_p',
      message0: t('blocks.callP'),
      args0: [{ type: 'field_dropdown', name: 'NAME', options: fns }, num('ARG')],
      inputsInline: true,
      ...stack,
      style: 'rk_fn',
    },
    { type: 'rk_param', message0: t('blocks.param'), output: 'Number', style: 'rk_fn' },
    {
      type: 'rk_set_var',
      message0: t('blocks.set'),
      args0: [{ type: 'field_dropdown', name: 'VAR', options: vars }, num('VALUE')],
      inputsInline: true,
      ...stack,
      style: 'rk_variable',
    },
    {
      type: 'rk_change_var',
      message0: t('blocks.change'),
      args0: [{ type: 'field_dropdown', name: 'VAR', options: vars }, num('VALUE')],
      inputsInline: true,
      ...stack,
      style: 'rk_variable',
    },
    {
      type: 'rk_var_get',
      message0: '%1',
      args0: [{ type: 'field_dropdown', name: 'VAR', options: vars }],
      output: 'Number',
      style: 'rk_variable',
    },
    {
      type: 'rk_num',
      message0: '%1',
      args0: [{ type: 'field_number', name: 'NUM', value: 1, min: -9999, max: 9999, precision: 1 }],
      output: 'Number',
      style: 'rk_math',
    },
  ]);
}
