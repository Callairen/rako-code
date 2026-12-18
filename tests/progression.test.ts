import { describe, expect, it } from 'vitest';
import { LEVEL_BY_ID, levelsOfWorld } from '../src/curriculum';
import {
  BADGES,
  applyJumpTest,
  applyLevelResult,
  applyQuizResult,
  buyItem,
  buyStreakFloat,
  computeStars,
  createProfile,
  currentStreak,
  dayKey,
  levelFromXp,
  levelProgress,
  pickDailyMissions,
  titleKeyForLevel,
  xpForLevel,
  type LevelResult,
  type Profile,
} from '../src/progression';

const T = (iso: string) => Date.parse(iso);
const UTC = 0;
const fresh = (over: Partial<Profile> = {}) => ({
  ...createProfile({
    id: 'kid1',
    name: 'Dewi',
    now: T('2026-03-01T08:00:00Z'),
    tzOffsetMin: UTC,
    dailyGoal: 1,
  }),
  ...over,
});
let n = 0;
const result = (levelId: string, over: Partial<LevelResult> = {}): LevelResult => ({
  resultId: `r${++n}`,
  levelId,
  blocksUsed: LEVEL_BY_ID[levelId].optimalBlocks,
  usedHint3: false,
  hintsUsed: 0,
  attempts: 1,
  seconds: 30,
  ...over,
});
const play = (p: Profile, id: string, at: string, over: Partial<LevelResult> = {}) =>
  applyLevelResult(p, result(id, over), T(at), UTC);

describe('stars', () => {
  const easy = LEVEL_BY_ID.w1l1; // no budget
  const medium = LEVEL_BY_ID.w1l4; // budget 12, optimal 11
  it('gives 1 star for finishing, 2 within budget or without hint 3, 3 for optimal without hint 3', () => {
    expect(computeStars(medium, 20, false, 1)).toBe(1);
    expect(computeStars(medium, 12, false, 1)).toBe(2);
    expect(computeStars(medium, 11, false, 1)).toBe(3);
    expect(computeStars(medium, 11, true, 1)).toBe(2);
    expect(computeStars(easy, 9, true, 1)).toBe(1);
    expect(computeStars(easy, 9, false, 1)).toBe(2);
    expect(computeStars(easy, 2, false, 1)).toBe(3);
  });
  it('rates predict levels by attempts', () => {
    const p = LEVEL_BY_ID.w1l6;
    expect([1, 2, 3].map((a) => computeStars(p, 0, false, a))).toEqual([3, 2, 1]);
  });
});

describe('XP, shells, fish and levels', () => {
  it('awards difficulty XP, star bonus and first-try bonus on first completion', () => {
    const { state, rewards } = play(fresh(), 'w1l1', '2026-03-01T09:00:00Z');
    expect(state.xp).toBe(10 + 5 * 2 + 10 + 0); // 3 stars + first try
    expect(state.shells).toBe(5 + 3 * 2);
    expect(state.fish).toEqual([LEVEL_BY_ID.w1l1.reward]);
    expect(rewards.some((r) => r.type === 'fish')).toBe(true);
    expect(state.levels.w1l1.stars).toBe(3);
  });
  it('gives hard levels a crown, more XP and bonus shells', () => {
    const { state, rewards } = play(fresh(), 'w1l7', '2026-03-01T09:00:00Z');
    expect(rewards).toContainEqual({ type: 'crown' });
    expect(state.xp).toBeGreaterThanOrEqual(35);
  });
  it('replaying only rewards the newly earned stars', () => {
    const start = fresh();
    start.daily.missions = []; // isolate star XP from mission bonuses
    let s = play(start, 'w1l4', '2026-03-01T09:00:00Z', { blocksUsed: 30, attempts: 3 }).state; // 1 star
    expect(s.levels.w1l4.stars).toBe(1);
    const xp1 = s.xp;
    const shells1 = s.shells;
    const r2 = play(s, 'w1l4', '2026-03-01T09:05:00Z', { blocksUsed: 11 }); // -> 3 stars
    s = r2.state;
    expect(s.xp - xp1).toBe(5 * 2);
    expect(s.shells - shells1).toBe(3 * 2);
    const r3 = play(s, 'w1l4', '2026-03-01T09:10:00Z', { blocksUsed: 11 });
    expect(r3.state.xp).toBe(s.xp);
    expect(r3.state.fish.length).toBe(1);
  });
  it('is idempotent for the same result id', () => {
    const r = result('w1l2');
    const a = applyLevelResult(fresh(), r, T('2026-03-01T09:00:00Z'), UTC);
    const b = applyLevelResult(a.state, r, T('2026-03-01T09:00:01Z'), UTC);
    expect(b.state).toEqual(a.state);
    expect(b.rewards).toEqual([]);
  });
  it('never mutates its input', () => {
    const p = fresh();
    const snapshot = structuredClone(p);
    play(p, 'w1l1', '2026-03-01T09:00:00Z');
    expect(p).toEqual(snapshot);
  });
  it('uses 25*n*(n+1) XP per learner level, capped at 30, with titles every 5 levels', () => {
    expect(xpForLevel(1)).toBe(50);
    expect(xpForLevel(2)).toBe(150);
    expect(levelFromXp(49)).toBe(0);
    expect(levelFromXp(50)).toBe(1);
    expect(levelFromXp(149)).toBe(1);
    expect(levelFromXp(10_000_000)).toBe(30);
    expect([0, 4, 5, 10, 15, 20, 25, 30].map(titleKeyForLevel)).toEqual([
      'shellkid',
      'shellkid',
      'swimmer',
      'reefExplorer',
      'diver',
      'navigator',
      'captain',
      'captain',
    ]);
    expect(levelProgress(100).ratio).toBeCloseTo(0.5);
  });
  it('reports a level-up reward', () => {
    const { rewards } = play(fresh({ xp: 45 }), 'w1l1', '2026-03-01T09:00:00Z');
    expect(rewards.find((r) => r.type === 'levelUp')).toMatchObject({ level: 1, title: 'shellkid' });
  });
});

describe('daily goal and streak', () => {
  it('counts a streak across consecutive days and resets after a gap', () => {
    let s = fresh();
    s = play(s, 'w1l1', '2026-03-01T09:00:00Z').state;
    expect(s.streak.count).toBe(1);
    s = play(s, 'w1l2', '2026-03-02T09:00:00Z').state;
    expect(s.streak.count).toBe(2);
    s = play(s, 'w1l3', '2026-03-02T20:00:00Z').state; // same day: no change
    expect(s.streak.count).toBe(2);
    s = play(s, 'w1l4', '2026-03-05T09:00:00Z').state; // missed 2 days
    expect(s.streak.count).toBe(1);
    expect(s.streak.best).toBe(2);
  });
  it('only counts the streak once the daily goal is met', () => {
    let s = fresh({ dailyGoal: 3 });
    s = play(s, 'w1l1', '2026-03-01T09:00:00Z').state;
    s = play(s, 'w1l2', '2026-03-01T09:10:00Z').state;
    expect(s.streak.count).toBe(0);
    const out = play(s, 'w1l3', '2026-03-01T09:20:00Z');
    expect(out.state.streak.count).toBe(1);
    expect(out.rewards).toContainEqual({ type: 'goalMet' });
  });
  it('spends a streak float automatically when exactly one day is missed', () => {
    let s = play(fresh(), 'w1l1', '2026-03-01T09:00:00Z').state;
    s = { ...s, floats: 1 };
    const out = play(s, 'w1l2', '2026-03-03T09:00:00Z');
    expect(out.state.streak.count).toBe(2);
    expect(out.state.floats).toBe(0);
    expect(out.rewards).toContainEqual({ type: 'floatUsed' });
    expect(currentStreak(s, T('2026-03-03T08:00:00Z'), UTC)).toBe(1);
    expect(currentStreak({ ...s, floats: 0 }, T('2026-03-03T08:00:00Z'), UTC)).toBe(0);
  });
  it('uses the local calendar day for different time zones', () => {
    const late = T('2026-03-01T18:00:00Z');
    expect(dayKey(late, 0)).toBe('2026-03-01');
    expect(dayKey(late, -420)).toBe('2026-03-02'); // UTC+7
    expect(dayKey(late, 300)).toBe('2026-03-01'); // UTC-5
    let s = fresh();
    s = applyLevelResult(s, result('w1l1'), T('2026-03-01T18:00:00Z'), -420).state; // Mar 2 local
    s = applyLevelResult(s, result('w1l2'), T('2026-03-02T02:00:00Z'), -420).state; // Mar 2 local, same day
    expect(s.streak.count).toBe(1);
    s = applyLevelResult(s, result('w1l3'), T('2026-03-02T18:00:00Z'), -420).state; // Mar 3 local
    expect(s.streak.count).toBe(2);
  });
});

describe('daily missions', () => {
  it('are deterministic for date + profile and always three distinct', () => {
    const a = pickDailyMissions('2026-03-01', 'kid1');
    const b = pickDailyMissions('2026-03-01', 'kid1');
    expect(a).toEqual(b);
    expect(new Set(a.map((m) => m.id)).size).toBe(3);
    const days = new Set(
      Array.from({ length: 10 }, (_, i) =>
        pickDailyMissions(`2026-03-${10 + i}`, 'kid1')
          .map((m) => m.id)
          .join(),
      ),
    );
    expect(days.size).toBeGreaterThan(3);
  });
  it('reward shells and XP when completed, and refresh on a new day', () => {
    let s = fresh();
    s.daily.missions = [{ id: 'levels2', target: 2, progress: 0, done: false }, ...s.daily.missions.slice(1)];
    s = play(s, 'w1l1', '2026-03-01T09:00:00Z').state;
    const out = play(s, 'w1l2', '2026-03-01T09:10:00Z');
    expect(out.rewards).toContainEqual({ type: 'mission', id: 'levels2' });
    expect(out.state.stats.missionsDone).toBeGreaterThanOrEqual(1);
    const next = play(out.state, 'w1l3', '2026-03-02T09:00:00Z').state;
    expect(next.daily.day).toBe('2026-03-02');
  });
});

describe('quizzes, jump tests and shop', () => {
  it('passing needs 4/5, gives XP and a rare fish once, and can be repeated freely', () => {
    let s = fresh();
    const fail = applyQuizResult(
      s,
      { resultId: 'q1', world: 1, score: 3, total: 5 },
      T('2026-03-01T09:00:00Z'),
      UTC,
    );
    expect(fail.state.quizzes['1'].passed).toBe(false);
    expect(fail.state.xp).toBe(0);
    const ok = applyQuizResult(
      fail.state,
      { resultId: 'q2', world: 1, score: 4, total: 5 },
      T('2026-03-01T09:05:00Z'),
      UTC,
    );
    expect(ok.state.xp).toBe(30);
    expect(ok.state.fish).toContain('r1');
    const again = applyQuizResult(
      ok.state,
      { resultId: 'q3', world: 1, score: 5, total: 5 },
      T('2026-03-01T09:10:00Z'),
      UTC,
    );
    expect(again.state.xp).toBe(30);
    expect(again.state.quizzes['1'].best).toBe(5);
    s = again.state;
    expect(s.badges.quizAce).toBeDefined();
  });
  it('a jump test unlocks the next world', () => {
    const out = applyJumpTest(fresh(), 3, 5, T('2026-03-01T09:00:00Z'), 'j1');
    expect(out.state.jumped).toContain(3);
    expect(out.state.quizzes['2'].passed).toBe(true);
    expect(applyJumpTest(fresh(), 3, 2, T('2026-03-01T09:00:00Z'), 'j2').state.jumped).toEqual([]);
  });
  it('buys streak floats (max 2) and items with shells', () => {
    let s = fresh({ shells: 100 });
    const a = buyStreakFloat(s);
    expect(a.ok && a.state.floats).toBe(1);
    if (a.ok) s = a.state;
    const b = buyStreakFloat(s);
    if (b.ok) s = b.state;
    expect(s.floats).toBe(2);
    expect(buyStreakFloat(s)).toEqual({ ok: false, reason: 'max' });
    const item = buyItem(s, 'owned', 'hat-cap', 20);
    expect(item.ok && item.state.shells).toBe(s.shells - 20);
    expect(buyItem(fresh(), 'owned', 'hat-cap', 20)).toEqual({ ok: false, reason: 'poor' });
    expect(buyItem(fresh({ shells: 50 }), 'owned', 'hat-cap', 20, 5)).toEqual({ ok: false, reason: 'level' });
  });
});

describe('badges', () => {
  it('has at least 20 badges and awards the first one', () => {
    expect(BADGES.length).toBeGreaterThanOrEqual(20);
    const out = play(fresh(), 'w1l1', '2026-03-01T09:00:00Z');
    expect(out.state.badges.firstSteps).toBeDefined();
    expect(out.rewards).toContainEqual({ type: 'badge', id: 'firstSteps' });
  });
  it('awards a world badge and the captain badge only when everything is done', () => {
    let s = fresh();
    for (const l of levelsOfWorld(1)) s = play(s, l.id, '2026-03-01T09:00:00Z').state;
    expect(s.badges.world1).toBeDefined();
    expect(s.badges.captain).toBeUndefined();
  });
  it('never takes anything away after a failed or repeated attempt', () => {
    const base = play(fresh(), 'w1l1', '2026-03-01T09:00:00Z').state;
    const after = play(base, 'w1l1', '2026-03-01T09:05:00Z', {
      attempts: 5,
      blocksUsed: 99,
      usedHint3: true,
    }).state;
    expect(after.xp).toBeGreaterThanOrEqual(base.xp);
    expect(after.shells).toBeGreaterThanOrEqual(base.shells);
    expect(after.levels.w1l1.stars).toBe(3);
  });
});
