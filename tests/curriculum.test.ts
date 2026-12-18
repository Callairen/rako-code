import { describe, expect, it } from 'vitest';
import { countBlocks, parseProgram, runProgram, drawingsMatch, runDsl, usedBlockTypes } from '../src/engine';
import {
  ALL_FISH_IDS,
  LEVELS,
  QUIZZES,
  RAW_LEVELS,
  WORLDS,
  levelSchema,
  levelsOfWorld,
  quizSchema,
  type Level,
} from '../src/curriculum';
import { isWorldUnlocked, levelStatus } from '../src/curriculum/unlock';

const solvable = (l: Level) => l.type !== 'predict';

describe('curriculum shape', () => {
  it('has 6 worlds x 9 levels (3 easy, 3 medium, 3 hard) and 6 quizzes of 5 questions', () => {
    expect(LEVELS).toHaveLength(54);
    expect(WORLDS).toHaveLength(6);
    for (const w of WORLDS) {
      const ls = levelsOfWorld(w.id);
      expect(ls).toHaveLength(9);
      expect(ls.filter((l) => l.difficulty === 'easy')).toHaveLength(3);
      expect(ls.filter((l) => l.difficulty === 'medium')).toHaveLength(3);
      expect(ls.filter((l) => l.difficulty === 'hard')).toHaveLength(3);
    }
    expect(QUIZZES).toHaveLength(6);
    for (const q of QUIZZES) expect(quizSchema.safeParse(q).success).toBe(true);
  });
  it('validates every level with the Zod schema and has unique ids and fish', () => {
    for (const d of RAW_LEVELS) expect(levelSchema.safeParse(d).success, d.id).toBe(true);
    expect(new Set(LEVELS.map((l) => l.id)).size).toBe(54);
    expect(new Set(LEVELS.map((l) => l.reward)).size).toBe(54);
    expect(ALL_FISH_IDS).toHaveLength(60);
  });
});

describe.each(LEVELS.filter(solvable))('level $id ($difficulty $type)', (level) => {
  const seeds = level.seeds ?? [1];
  it('reference solution succeeds on every seed', () => {
    for (const seed of seeds) {
      const r = runProgram(level, level.referenceSolution, { seed });
      expect(r.outcome, `seed ${seed}: ${r.failReason}`).toBe('success');
    }
    if (level.seeds) expect(level.seeds.length).toBeGreaterThanOrEqual(10);
  });
  it('solution block count equals optimalBlocks and fits the budget', () => {
    expect(countBlocks(level.referenceSolution)).toBe(level.optimalBlocks);
    if (level.blockBudget !== undefined) expect(level.optimalBlocks).toBeLessThanOrEqual(level.blockBudget);
  });
  it('only uses blocks that exist in the toolbox', () => {
    const used = usedBlockTypes(level.referenceSolution);
    for (const u of used) expect(level.toolbox, `${u} missing from toolbox`).toContain(u);
    if (level.startProgram)
      for (const u of usedBlockTypes(level.startProgram)) expect(level.toolbox).toContain(u);
  });
  it('follows difficulty rules', () => {
    const early = level.world <= 3 || level.world === 4;
    if (level.difficulty === 'easy') {
      const blocksCap = level.world <= 4 ? (level.type === 'draw' ? 7 : 6) : 8;
      expect(level.optimalBlocks).toBeLessThanOrEqual(blocksCap);
      expect(level.toolbox.length).toBeLessThanOrEqual(early ? 4 : 6);
      expect(level.blockBudget).toBeUndefined();
    }
    if (level.difficulty === 'medium' || level.difficulty === 'hard') expect(level.blockBudget).toBeDefined();
    if (level.difficulty === 'hard')
      expect(['debug', 'optimize', 'predict', 'build', 'draw']).toContain(level.type);
  });
  if (level.type === 'debug') {
    it('start program as given fails (it is really buggy)', () => {
      expect(level.startProgram).toBeDefined();
      for (const seed of seeds) expect(runProgram(level, level.startProgram!, { seed }).outcome).toBe('fail');
    });
  }
  if (level.world === 6) {
    it('shows text code side by side', () => expect(level.codeView).toBeDefined());
  }
});

describe('predict levels and quizzes have correct answers', () => {
  const check = (spec: Level['spec'], p: NonNullable<Level['predict']>) => {
    const prog = parseProgram(p.program);
    const r = runProgram({ spec }, prog);
    const ans = p.options[p.answer];
    if (p.ask === 'where') expect(ans).toMatchObject({ kind: 'cell', x: r.final.x, y: r.final.y });
    if (p.ask === 'count') expect(ans).toMatchObject({ kind: 'number', n: r.stats.fishCollected });
    if (p.ask === 'shape') {
      const draw = (src: string) =>
        runDsl({ spec: { mode: 'canvas', start: { x: 200, y: 300, heading: 0 }, target: '' } }, src).segments;
      expect(ans.kind).toBe('shape');
      const shown = draw(p.program);
      p.options.forEach((o, i) => {
        if (o.kind !== 'shape') return;
        const same = drawingsMatch(shown, draw(o.program));
        expect(same, `option ${i}`).toBe(i === p.answer);
      });
    }
    if (p.ask === 'program') {
      p.options.forEach((o, i) => {
        if (o.kind !== 'program') return;
        expect(o.program === p.program).toBe(i === p.answer);
      });
    }
    const keys = p.options.map((o) => JSON.stringify(o));
    expect(new Set(keys).size).toBe(keys.length);
  };
  it('predict levels', () => {
    for (const l of LEVELS.filter((x) => x.type === 'predict')) check(l.spec, l.predict!);
  });
  it('quiz predict questions', () => {
    for (const q of QUIZZES) {
      expect(q.questions.filter((x) => x.kind === 'predict').length).toBeGreaterThanOrEqual(3);
      for (const x of q.questions) if (x.kind === 'predict') check(x.spec, x.predict);
    }
  });
});

describe('unlock rules', () => {
  const none = { completed: new Set<string>(), quizPassed: new Set<number>(), jumped: new Set<number>() };
  it('starts with world 1 level 1 only', () => {
    expect(levelStatus(LEVELS[0], none)).toBe('available');
    expect(levelStatus(LEVELS[1], none)).toBe('locked');
    expect(isWorldUnlocked(2, none)).toBe(false);
  });
  it('unlocks the next world after easy+medium and the quiz, or a jump test', () => {
    const done = new Set(
      levelsOfWorld(1)
        .filter((l) => l.difficulty !== 'hard')
        .map((l) => l.id),
    );
    expect(isWorldUnlocked(2, { ...none, completed: done })).toBe(false);
    expect(isWorldUnlocked(2, { ...none, completed: done, quizPassed: new Set([1]) })).toBe(true);
    expect(isWorldUnlocked(3, { ...none, jumped: new Set([3]) })).toBe(true);
  });
  it('classroom mode opens everything and hard levels are optional', () => {
    expect(levelStatus(LEVELS[53], { ...none, classroom: true })).toBe('available');
    const em = new Set(
      levelsOfWorld(1)
        .filter((l) => l.difficulty !== 'hard')
        .map((l) => l.id),
    );
    expect(levelStatus(LEVELS[6], { ...none, completed: em })).toBe('available');
    expect(levelStatus(LEVELS[7], { ...none, completed: em })).toBe('locked');
  });
});
