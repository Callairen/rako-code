import { z } from 'zod';
import { parseProgram } from '../engine/dsl';
import { BLOCK_KEYS, CONCEPTS } from './types';

const dsl = (opts: { allowEmpty?: boolean } = {}) =>
  z.string().superRefine((src, ctx) => {
    try {
      const p = parseProgram(src);
      if (!opts.allowEmpty && p.length === 0) ctx.addIssue({ code: 'custom', message: 'empty program' });
    } catch (e) {
      ctx.addIssue({ code: 'custom', message: (e as Error).message });
    }
  });

export const gridSpecSchema = z.object({
  mode: z.literal('grid'),
  rows: z.array(z.string().regex(/^[#.SNFG]+$/)).min(1),
  dir: z.enum(['N', 'E', 'S', 'W']),
  randomFish: z
    .object({
      count: z.number().int().min(1),
      on: z.enum(['route', 'path']),
      kind: z.enum(['F', 'G']).optional(),
    })
    .optional(),
  goalFish: z.enum(['all', 'glow']).optional(),
  dark: z.boolean().optional(),
});

export const canvasSpecSchema = z.object({
  mode: z.literal('canvas'),
  start: z.object({ x: z.number(), y: z.number(), heading: z.number() }),
  target: dsl({ allowEmpty: true }),
  matchColor: z.boolean().optional(),
});

const optionSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('cell'), x: z.number().int(), y: z.number().int() }),
  z.object({ kind: z.literal('number'), n: z.number().int() }),
  z.object({ kind: z.literal('shape'), program: dsl() }),
  z.object({ kind: z.literal('program'), program: dsl() }),
]);

export const predictSchema = z
  .object({
    program: dsl(),
    show: z.enum(['blocks', 'js', 'python']),
    ask: z.enum(['where', 'count', 'shape', 'program']),
    options: z.array(optionSchema).min(3).max(4),
    answer: z.number().int().min(0),
  })
  .refine((p) => p.answer < p.options.length, 'answer out of range');

export const levelSchema = z.object({
  id: z.string().regex(/^w[1-6]l[1-9]$/),
  world: z.number().int().min(1).max(6),
  index: z.number().int().min(1).max(9),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  type: z.enum(['build', 'debug', 'predict', 'optimize', 'draw']),
  concepts: z.array(z.enum(CONCEPTS as [string, ...string[]])).min(1),
  spec: z.discriminatedUnion('mode', [gridSpecSchema, canvasSpecSchema]),
  toolbox: z.array(z.enum(BLOCK_KEYS)).min(1),
  startProgram: dsl().optional(),
  lockedBlocks: z.boolean().optional(),
  blockBudget: z.number().int().positive().optional(),
  optimalBlocks: z.number().int().min(0),
  referenceSolution: dsl({ allowEmpty: true }),
  seeds: z.array(z.number().int()).optional(),
  predict: predictSchema.optional(),
  codeView: z.enum(['js', 'python']).optional(),
});

export const quizSchema = z.object({
  world: z.number().int().min(1).max(6),
  questions: z
    .array(
      z.discriminatedUnion('kind', [
        z.object({
          kind: z.literal('predict'),
          spec: z.discriminatedUnion('mode', [gridSpecSchema, canvasSpecSchema]),
          predict: predictSchema,
        }),
        z.object({
          kind: z.literal('mcq'),
          answer: z.number().int().min(0),
          options: z.number().int().min(2).max(4),
        }),
      ]),
    )
    .length(5),
});
