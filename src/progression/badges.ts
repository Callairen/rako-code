import { ALL_FISH_IDS, LEVELS, levelsOfWorld } from '../curriculum';
import type { Profile } from './types';
import { levelFromXp } from './xp';

export interface BadgeDef {
  id: string;
  /** Icon key rendered by the Badge component. */
  icon:
    | 'star'
    | 'footprint'
    | 'bug'
    | 'bubble'
    | 'crown'
    | 'wave'
    | 'fish'
    | 'shell'
    | 'flag'
    | 'trophy'
    | 'target'
    | 'compass';
  /** Returns [current, target]. */
  progress: (p: Profile) => [number, number];
}

const doneCount = (p: Profile, filter: (l: (typeof LEVELS)[number]) => boolean = () => true) =>
  LEVELS.filter((l) => filter(l) && p.levels[l.id]).length;
const totalOf = (filter: (l: (typeof LEVELS)[number]) => boolean) => LEVELS.filter(filter).length;
const totalStars = (p: Profile) => Object.values(p.levels).reduce((n, r) => n + r.stars, 0);
const worldDone =
  (w: number) =>
  (p: Profile): [number, number] => {
    const ls = levelsOfWorld(w);
    return [ls.filter((l) => p.levels[l.id]).length, ls.length];
  };

export const BADGES: BadgeDef[] = [
  { id: 'firstSteps', icon: 'footprint', progress: (p) => [doneCount(p), 1] },
  {
    id: 'noHints10',
    icon: 'target',
    progress: (p) => [Object.values(p.levels).filter((r) => r.cleanRun).length, 10],
  },
  {
    id: 'bugHunter',
    icon: 'bug',
    progress: (p) => [doneCount(p, (l) => l.type === 'debug'), totalOf((l) => l.type === 'debug')],
  },
  {
    id: 'bubbleArtist',
    icon: 'bubble',
    progress: (p) => [doneCount(p, (l) => l.type === 'draw'), totalOf((l) => l.type === 'draw')],
  },
  {
    id: 'thriftyKing',
    icon: 'crown',
    progress: (p) => [
      LEVELS.filter((l) => l.type === 'optimize' && (p.levels[l.id]?.stars ?? 0) === 3).length,
      totalOf((l) => l.type === 'optimize'),
    ],
  },
  { id: 'wave3', icon: 'wave', progress: (p) => [p.streak.best, 3] },
  { id: 'wave7', icon: 'wave', progress: (p) => [p.streak.best, 7] },
  { id: 'aquarium20', icon: 'fish', progress: (p) => [p.fish.length, 20] },
  { id: 'fullAquarium', icon: 'fish', progress: (p) => [p.fish.length, ALL_FISH_IDS.length] },
  { id: 'world1', icon: 'flag', progress: worldDone(1) },
  { id: 'world2', icon: 'flag', progress: worldDone(2) },
  { id: 'world3', icon: 'flag', progress: worldDone(3) },
  { id: 'world4', icon: 'flag', progress: worldDone(4) },
  { id: 'world5', icon: 'flag', progress: worldDone(5) },
  { id: 'world6', icon: 'flag', progress: worldDone(6) },
  { id: 'stars30', icon: 'star', progress: (p) => [totalStars(p), 30] },
  { id: 'crown1', icon: 'crown', progress: (p) => [doneCount(p, (l) => l.difficulty === 'hard'), 1] },
  {
    id: 'quizAce',
    icon: 'trophy',
    progress: (p) => [Object.values(p.quizzes).filter((q) => q.best >= 5).length, 1],
  },
  { id: 'level5', icon: 'compass', progress: (p) => [levelFromXp(p.xp), 5] },
  {
    id: 'firstTry5',
    icon: 'target',
    progress: (p) => [Object.values(p.levels).filter((r) => r.firstTry).length, 5],
  },
  { id: 'mission10', icon: 'shell', progress: (p) => [p.stats.missionsDone, 10] },
  { id: 'captain', icon: 'trophy', progress: (p) => [doneCount(p), LEVELS.length] },
];
export const BADGE_BY_ID: Record<string, BadgeDef> = Object.fromEntries(BADGES.map((b) => [b.id, b]));

export const earnedBadges = (p: Profile): string[] =>
  BADGES.filter((b) => {
    const [cur, tgt] = b.progress(p);
    return tgt > 0 && cur >= tgt;
  }).map((b) => b.id);
