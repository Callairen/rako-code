import { LEVEL_BY_ID, QUIZ_PASS_SCORE, fishForOrder, rareFishForWorld } from '../curriculum';
import type { Level } from '../curriculum/types';
import { earnedBadges } from './badges';
import { advanceMissions, freshDaily, MISSION_SHELLS, MISSION_XP } from './missions';
import {
  FIRST_TRY_XP,
  FLOAT_PRICE,
  HARD_SHELL_BONUS,
  LEVEL_SHELLS,
  MAX_FLOATS,
  QUIZ_SHELLS,
  QUIZ_XP,
  STAR_SHELLS,
  STAR_XP,
  XP_BASE,
  computeStars,
  levelFromXp,
  titleKeyForLevel,
} from './xp';
import {
  SCHEMA_VERSION,
  type ApplyOutcome,
  type AvatarConfig,
  type LevelRecord,
  type LevelResult,
  type Profile,
  type QuizResult,
  type Reward,
} from './types';

export * from './types';
export * from './xp';
export { BADGES, BADGE_BY_ID, earnedBadges } from './badges';
export { MISSION_POOL, MISSION_BY_ID, pickDailyMissions, hashString } from './missions';

const SEEN_LIMIT = 30;

export type Clock = Date | number;
const toMs = (now: Clock) => (typeof now === 'number' ? now : now.getTime());

/** Local calendar day (YYYY-MM-DD) for a timestamp. `tzOffsetMin` follows Date#getTimezoneOffset (UTC+7 = -420). */
export function dayKey(now: Clock, tzOffsetMin = new Date(toMs(now)).getTimezoneOffset()): string {
  return new Date(toMs(now) - tzOffsetMin * 60000).toISOString().slice(0, 10);
}
export function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 86400000);
}

export const DEFAULT_AVATAR: AvatarConfig = {
  base: 'otter',
  color: 0,
  face: 0,
  hat: null,
  goggles: null,
  accessory: null,
  bg: 0,
};

export function createProfile(init: {
  id: string;
  name: string;
  avatar?: AvatarConfig;
  dailyGoal?: 1 | 3 | 5;
  now: Clock;
  tzOffsetMin?: number;
}): Profile {
  const day = dayKey(init.now, init.tzOffsetMin);
  return {
    schemaVersion: SCHEMA_VERSION,
    id: init.id,
    name: init.name,
    avatar: init.avatar ?? DEFAULT_AVATAR,
    dailyGoal: init.dailyGoal ?? 3,
    createdAt: new Date(toMs(init.now)).toISOString(),
    xp: 0,
    shells: 0,
    floats: 0,
    levels: {},
    quizzes: {},
    jumped: [],
    streak: { count: 0, best: 0, lastDay: null },
    daily: freshDaily(day, init.id),
    fish: [],
    decor: [],
    owned: [],
    badges: {},
    stats: {
      hints: 0,
      attempts: 0,
      firstTries: 0,
      seconds: 0,
      purchases: 0,
      missionsDone: 0,
      freeCanvases: 0,
    },
    seen: [],
  };
}

const clone = (p: Profile): Profile => structuredClone(p);

/** Refreshes daily missions when the calendar day changed. Pure. */
export function ensureDaily(state: Profile, now: Clock, tzOffsetMin?: number): Profile {
  const today = dayKey(now, tzOffsetMin);
  if (state.daily.day === today) return state;
  const next = clone(state);
  next.daily = freshDaily(today, state.id);
  return next;
}

/** Streak as the child should see it today (a streak that lapsed shows as 0). */
export function currentStreak(state: Profile, now: Clock, tzOffsetMin?: number): number {
  const last = state.streak.lastDay;
  if (!last) return 0;
  const gap = daysBetween(last, dayKey(now, tzOffsetMin));
  if (gap <= 1) return state.streak.count;
  if (gap === 2 && state.floats > 0) return state.streak.count;
  return 0;
}

function grantXp(p: Profile, amount: number, rewards: Reward[]) {
  if (amount <= 0) return;
  const before = levelFromXp(p.xp);
  p.xp += amount;
  rewards.push({ type: 'xp', amount });
  const after = levelFromXp(p.xp);
  if (after > before) rewards.push({ type: 'levelUp', level: after, title: titleKeyForLevel(after) });
}
function grantShells(p: Profile, amount: number, rewards: Reward[]) {
  if (amount <= 0) return;
  p.shells += amount;
  rewards.push({ type: 'shells', amount });
}

function finishMissions(p: Profile, ids: string[], rewards: Reward[]) {
  for (const id of ids) {
    p.stats.missionsDone++;
    rewards.push({ type: 'mission', id });
    grantXp(p, MISSION_XP, rewards);
    grantShells(p, MISSION_SHELLS, rewards);
  }
}

function updateStreak(p: Profile, today: string, rewards: Reward[]) {
  const last = p.streak.lastDay;
  if (last === today) return;
  const gap = last ? daysBetween(last, today) : null;
  if (gap === 1) p.streak.count++;
  else if (gap === 2 && p.floats > 0) {
    p.floats--;
    p.streak.count++;
    rewards.push({ type: 'floatUsed' });
  } else p.streak.count = 1;
  p.streak.lastDay = today;
  p.streak.best = Math.max(p.streak.best, p.streak.count);
  rewards.push({ type: 'streak', count: p.streak.count });
}

function countDailyCompletion(p: Profile, today: string, rewards: Reward[]) {
  p.daily.completed++;
  if (!p.daily.goalMet && p.daily.completed >= p.dailyGoal) {
    p.daily.goalMet = true;
    rewards.push({ type: 'goalMet' });
    updateStreak(p, today, rewards);
  }
}

function awardBadges(p: Profile, now: Clock, rewards: Reward[]) {
  for (const id of earnedBadges(p)) {
    if (!p.badges[id]) {
      p.badges[id] = new Date(toMs(now)).toISOString();
      rewards.push({ type: 'badge', id });
    }
  }
}

const remember = (p: Profile, id: string) => {
  p.seen = [...p.seen, id].slice(-SEEN_LIMIT);
};

/**
 * Applies a successful level run to a profile. Pure: returns a new state and the rewards to celebrate.
 * Replaying a level only rewards newly earned stars; the same `resultId` is never counted twice.
 */
export function applyLevelResult(
  profile: Profile,
  result: LevelResult,
  now: Clock,
  tzOffsetMin?: number,
  getLevel: (id: string) => Level | undefined = (id) => LEVEL_BY_ID[id],
): ApplyOutcome {
  const level = getLevel(result.levelId);
  if (!level || profile.seen.includes(result.resultId)) return { state: profile, rewards: [] };

  const p = clone(ensureDaily(profile, now, tzOffsetMin));
  const today = dayKey(now, tzOffsetMin);
  const rewards: Reward[] = [];
  const prev: LevelRecord | undefined = p.levels[level.id];
  const stars = computeStars(level, result.blocksUsed, result.usedHint3, result.attempts);
  const firstCompletion = !prev;
  const previousStars = prev?.stars ?? 0;
  const gained = Math.max(0, stars - previousStars);
  const firstTry = firstCompletion && result.attempts <= 1;

  p.stats.hints += result.hintsUsed;
  p.stats.attempts += result.attempts;
  p.stats.seconds += Math.round(result.seconds);
  p.daily.seconds += Math.round(result.seconds);
  if (firstTry) p.stats.firstTries++;

  p.levels[level.id] = {
    stars: Math.max(previousStars, stars),
    bestBlocks: prev ? Math.min(prev.bestBlocks, result.blocksUsed) : result.blocksUsed,
    attempts: (prev?.attempts ?? 0) + result.attempts,
    completions: (prev?.completions ?? 0) + 1,
    firstTry: prev?.firstTry || firstTry,
    cleanRun: (prev?.cleanRun ?? false) || result.hintsUsed === 0,
    hintsUsed: (prev?.hintsUsed ?? 0) + result.hintsUsed,
    seconds: (prev?.seconds ?? 0) + Math.round(result.seconds),
    completedAt: new Date(toMs(now)).toISOString(),
  };

  if (gained > 0 || firstCompletion)
    rewards.push({ type: 'stars', stars: Math.max(previousStars, stars), previous: previousStars });
  if (firstCompletion) {
    grantXp(p, XP_BASE[level.difficulty] + STAR_XP * (stars - 1) + (firstTry ? FIRST_TRY_XP : 0), rewards);
    grantShells(
      p,
      LEVEL_SHELLS + STAR_SHELLS * (stars - 1) + (level.difficulty === 'hard' ? HARD_SHELL_BONUS : 0),
      rewards,
    );
    if (level.difficulty === 'hard') rewards.push({ type: 'crown' });
    if (!p.fish.includes(level.reward)) {
      p.fish.push(level.reward);
      rewards.push({ type: 'fish', id: level.reward });
    }
  } else if (gained > 0) {
    grantXp(p, STAR_XP * gained, rewards);
    grantShells(p, STAR_SHELLS * gained, rewards);
  }

  countDailyCompletion(p, today, rewards);
  finishMissions(
    p,
    advanceMissions(p.daily, { kind: 'level', level, stars, clean: result.hintsUsed === 0 }),
    rewards,
  );
  awardBadges(p, now, rewards);
  remember(p, result.resultId);
  return { state: p, rewards };
}

/** Applies a checkpoint quiz attempt. Passing needs at least 4 of 5 and can be repeated without penalty. */
export function applyQuizResult(
  profile: Profile,
  result: QuizResult,
  now: Clock,
  tzOffsetMin?: number,
): ApplyOutcome {
  if (profile.seen.includes(result.resultId)) return { state: profile, rewards: [] };
  const p = clone(ensureDaily(profile, now, tzOffsetMin));
  const rewards: Reward[] = [];
  const key = String(result.world);
  const prev = p.quizzes[key];
  const passed = result.score >= QUIZ_PASS_SCORE;
  p.quizzes[key] = {
    best: Math.max(prev?.best ?? 0, result.score),
    passed: !!prev?.passed || passed,
    attempts: (prev?.attempts ?? 0) + 1,
  };
  if (passed && !prev?.passed) {
    grantXp(p, QUIZ_XP, rewards);
    grantShells(p, QUIZ_SHELLS, rewards);
    const rare = rareFishForWorld(result.world).id;
    if (!p.fish.includes(rare)) {
      p.fish.push(rare);
      rewards.push({ type: 'fish', id: rare });
    }
    finishMissions(p, advanceMissions(p.daily, { kind: 'quiz' }), rewards);
  }
  awardBadges(p, now, rewards);
  remember(p, result.resultId);
  return { state: p, rewards };
}

/** "Jump test": passing the quiz of world n-1 unlocks world n without playing its levels. */
export function applyJumpTest(
  profile: Profile,
  targetWorld: number,
  score: number,
  now: Clock,
  resultId: string,
): ApplyOutcome {
  if (profile.seen.includes(resultId) || score < QUIZ_PASS_SCORE) {
    return { state: profile, rewards: [] };
  }
  const p = clone(profile);
  const prevWorld = String(targetWorld - 1);
  p.quizzes[prevWorld] = {
    best: Math.max(p.quizzes[prevWorld]?.best ?? 0, score),
    passed: true,
    attempts: (p.quizzes[prevWorld]?.attempts ?? 0) + 1,
  };
  if (!p.jumped.includes(targetWorld)) p.jumped.push(targetWorld);
  remember(p, resultId);
  const rewards: Reward[] = [];
  awardBadges(p, now, rewards);
  return { state: p, rewards };
}

export function addPlaySeconds(profile: Profile, seconds: number, now: Clock, tzOffsetMin?: number): Profile {
  const p = clone(ensureDaily(profile, now, tzOffsetMin));
  p.daily.seconds += seconds;
  p.stats.seconds += seconds;
  return p;
}

export type PurchaseResult =
  { ok: true; state: Profile } | { ok: false; reason: 'poor' | 'owned' | 'max' | 'level' };

export function buyStreakFloat(profile: Profile): PurchaseResult {
  if (profile.floats >= MAX_FLOATS) return { ok: false, reason: 'max' };
  if (profile.shells < FLOAT_PRICE) return { ok: false, reason: 'poor' };
  const p = clone(profile);
  p.shells -= FLOAT_PRICE;
  p.floats++;
  p.stats.purchases++;
  return { ok: true, state: p };
}

/** Buys an avatar item (`owned`) or an aquarium decoration (`decor`). */
export function buyItem(
  profile: Profile,
  kind: 'owned' | 'decor',
  id: string,
  price: number,
  requiredLevel = 0,
): PurchaseResult {
  if (profile[kind].includes(id)) return { ok: false, reason: 'owned' };
  if (levelFromXp(profile.xp) < requiredLevel) return { ok: false, reason: 'level' };
  if (profile.shells < price) return { ok: false, reason: 'poor' };
  const p = clone(profile);
  p.shells -= price;
  p[kind].push(id);
  p.stats.purchases++;
  return { ok: true, state: p };
}

export { fishForOrder };
