import { LEVELS } from '../curriculum';
import {
  applyLevelResult,
  applyQuizResult,
  createProfile,
  DEFAULT_AVATAR,
  type Profile,
} from '../progression';

/** Showcase profile (level ~12 with a full-looking aquarium) for the About page and portfolio demos. */
export function buildDemoProfile(now = Date.parse('2026-06-01T09:00:00Z')): Profile {
  let p = createProfile({
    id: 'demo-profile',
    name: 'Demo',
    avatar: { ...DEFAULT_AVATAR, base: 'penguin', color: 1, hat: 'hat-cap', goggles: 'goggles-round' },
    dailyGoal: 3,
    now: now - 86400000 * 9,
    tzOffsetMin: 0,
  });
  let t = now - 86400000 * 9;
  const doneLevels = LEVELS.filter(
    (l) => l.world <= 2 || (l.world === 3 && l.index <= 6) || l.index === 7,
  ).slice(0, 26);
  doneLevels.forEach((l, i) => {
    t += i % 3 === 0 ? 86400000 : 600000;
    const sloppy = i % 4 === 0;
    p = applyLevelResult(
      p,
      {
        resultId: `demo-${l.id}`,
        levelId: l.id,
        blocksUsed: sloppy ? l.optimalBlocks + 6 : l.optimalBlocks,
        usedHint3: i % 7 === 3,
        hintsUsed: i % 5 === 0 ? 1 : 0,
        attempts: sloppy ? 3 : 1,
        seconds: 90 + i * 7,
      },
      t,
      0,
    ).state;
  });
  for (const w of [1, 2]) {
    p = applyQuizResult(
      p,
      { resultId: `demo-q${w}`, world: w, score: w === 1 ? 5 : 4, total: 5 },
      t,
      0,
    ).state;
  }
  p.shells += 40;
  p.floats = 1;
  p.owned = ['hat-cap', 'goggles-round'];
  return p;
}
