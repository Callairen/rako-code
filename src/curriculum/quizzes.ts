import { runDsl } from '../engine';
import type { CanvasSpec, Dir, GridSpec } from '../engine';
import { canvas, grid } from './levels/helpers';
import type { PredictDef, PredictOption, QuizDef, QuizQuestion } from './types';

/** Inserts the correct option at `at`, so the right answer is not always first. */
function place(
  correct: PredictOption,
  wrong: PredictOption[],
  at: number,
): { options: PredictOption[]; answer: number } {
  const options = [...wrong];
  options.splice(Math.min(at, options.length), 0, correct);
  return { options, answer: Math.min(at, options.length - 1) };
}

function where(
  rows: string[],
  dir: Dir,
  program: string,
  wrong: [number, number][],
  at: number,
  show: PredictDef['show'] = 'blocks',
): QuizQuestion {
  const spec: GridSpec = grid(rows, dir);
  const r = runDsl({ spec }, program);
  const correct: PredictOption = { kind: 'cell', x: r.final.x, y: r.final.y };
  const { options, answer } = place(
    correct,
    wrong.map(([x, y]) => ({ kind: 'cell', x, y })),
    at,
  );
  return { kind: 'predict', spec, predict: { program, show, ask: 'where', options, answer } };
}

function count(
  rows: string[],
  program: string,
  wrong: number[],
  at: number,
  show: PredictDef['show'] = 'blocks',
): QuizQuestion {
  const spec: GridSpec = grid(rows, 'E');
  const r = runDsl({ spec }, program);
  const { options, answer } = place(
    { kind: 'number', n: r.stats.fishCollected },
    wrong.map((n) => ({ kind: 'number', n })),
    at,
  );
  return { kind: 'predict', spec, predict: { program, show, ask: 'count', options, answer } };
}

const SHAPES = {
  triangle: 'rep 3 { fd 80 turn 120 }',
  square: 'rep 4 { fd 80 turn 90 }',
  hexagon: 'rep 6 { fd 60 turn 60 }',
  star: 'rep 5 { fd 90 turn 144 }',
};
function shape(program: string, others: string[], at: number): QuizQuestion {
  const spec: CanvasSpec = canvas('');
  const { options, answer } = place(
    { kind: 'shape', program },
    others.map((p) => ({ kind: 'shape', program: p })),
    at,
  );
  return { kind: 'predict', spec, predict: { program, show: 'blocks', ask: 'shape', options, answer } };
}

function program(show: 'js' | 'python', shown: string, others: string[], at: number): QuizQuestion {
  const { options, answer } = place(
    { kind: 'program', program: shown },
    others.map((p) => ({ kind: 'program', program: p })),
    at,
  );
  return {
    kind: 'predict',
    spec: grid(['S...N']),
    predict: { program: shown, show, ask: 'program', options, answer },
  };
}

const mcq = (answer: number, options = 3): QuizQuestion => ({ kind: 'mcq', answer, options });

export const QUIZZES: QuizDef[] = [
  {
    world: 1,
    questions: [
      where(
        ['S...', '....'],
        'E',
        'F F R F',
        [
          [3, 0],
          [2, 0],
          [1, 1],
        ],
        1,
      ),
      mcq(0),
      where(
        ['....', '.S..', '....'],
        'N',
        'F L F',
        [
          [2, 0],
          [1, 1],
          [1, 0],
        ],
        2,
      ),
      mcq(1),
      where(
        ['S...', '....', '....'],
        'E',
        'F R F R F',
        [
          [2, 1],
          [0, 0],
          [1, 2],
        ],
        0,
      ),
    ],
  },
  {
    world: 2,
    questions: [
      count(['SFFFF'], 'rep 3 { F C }', [2, 4, 5], 1),
      where(
        ['S....', '.....', '.....'],
        'E',
        'rep 2 { F F R }',
        [
          [2, 0],
          [4, 2],
          [2, 1],
        ],
        2,
      ),
      mcq(2),
      count(['SF.F.F'], 'rep 4 { F C }', [1, 3, 4], 0),
      mcq(0),
    ],
  },
  {
    world: 3,
    questions: [
      count(['SF.FFN'], 'until { if fishHere { C } F }', [2, 4, 5], 2),
      mcq(0),
      where(
        ['S..', '##.', '##N'],
        'E',
        'until { if pathAhead { F } else { R } }',
        [
          [2, 1],
          [1, 0],
          [0, 0],
        ],
        0,
      ),
      mcq(1),
      where(
        ['S...', '....'],
        'E',
        'rep 5 { if pathAhead { F } else { R } }',
        [
          [3, 0],
          [2, 1],
          [3, 2],
        ],
        1,
      ),
    ],
  },
  {
    world: 4,
    questions: [
      shape(SHAPES.square, [SHAPES.triangle, SHAPES.hexagon, SHAPES.star], 1),
      mcq(0),
      shape(SHAPES.triangle, [SHAPES.square, SHAPES.hexagon, SHAPES.star], 0),
      mcq(2),
      shape(SHAPES.star, [SHAPES.triangle, SHAPES.square, SHAPES.hexagon], 3),
    ],
  },
  {
    world: 5,
    questions: [
      where(
        ['S....'],
        'E',
        'def A { F F } call A call A',
        [
          [2, 0],
          [3, 0],
          [1, 0],
        ],
        2,
      ),
      mcq(0),
      where(
        ['S......'],
        'E',
        'set size 2 rep 2 { FN $size }',
        [
          [2, 0],
          [3, 0],
          [6, 0],
        ],
        1,
      ),
      mcq(1),
      where(
        ['...', '...', '...'],
        'E',
        'def A p { FN @p R } call A 2 call A 1',
        [
          [2, 2],
          [1, 1],
          [2, 0],
        ],
        0,
      ),
    ],
  },
  {
    world: 6,
    questions: [
      where(
        ['.....', '.....', 'S....'],
        'E',
        'rep 2 { F F L }',
        [
          [2, 2],
          [2, 1],
          [0, 0],
        ],
        1,
        'python',
      ),
      mcq(0),
      count(['S.FF.FN'], 'until { if fishHere { C } F }', [1, 2, 4], 2, 'js'),
      mcq(2),
      program('js', 'rep 3 { F } L F', ['rep 3 { F } R F', 'rep 2 { F } L F', 'rep 3 { F } L'], 2),
    ],
  },
];
