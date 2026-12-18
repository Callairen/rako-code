export const SCHEMA_VERSION = 1;

export type AvatarBase = 'otter' | 'seal' | 'penguin' | 'cat';
export interface AvatarConfig {
  base: AvatarBase;
  /** Index into the body-colour palette of the base. */
  color: number;
  face: number;
  hat: string | null;
  goggles: string | null;
  accessory: string | null;
  bg: number;
}

export interface LevelRecord {
  stars: number;
  bestBlocks: number;
  /** Runs (successful or not) summed over all sessions. */
  attempts: number;
  completions: number;
  firstTry: boolean;
  /** True if any completion used no hints at all. */
  cleanRun: boolean;
  hintsUsed: number;
  seconds: number;
  completedAt: string;
}

export interface QuizRecord {
  best: number;
  passed: boolean;
  attempts: number;
}

export interface MissionState {
  id: string;
  target: number;
  progress: number;
  done: boolean;
}

export interface DailyState {
  /** Local calendar day, YYYY-MM-DD. */
  day: string;
  completed: number;
  goalMet: boolean;
  seconds: number;
  missions: MissionState[];
}

export interface Profile {
  schemaVersion: number;
  id: string;
  name: string;
  avatar: AvatarConfig;
  dailyGoal: 1 | 3 | 5;
  createdAt: string;
  /** Picture-lock: SHA-256 hash of the 3-picture sequence (light protection only). */
  lock?: { salt: string; hash: string };
  xp: number;
  shells: number;
  floats: number;
  levels: Record<string, LevelRecord>;
  quizzes: Record<string, QuizRecord>;
  jumped: number[];
  streak: { count: number; best: number; lastDay: string | null };
  daily: DailyState;
  fish: string[];
  decor: string[];
  owned: string[];
  badges: Record<string, string>;
  stats: {
    hints: number;
    attempts: number;
    firstTries: number;
    seconds: number;
    purchases: number;
    missionsDone: number;
    freeCanvases: number;
  };
  /** Ids of the latest processed results, for idempotency. */
  seen: string[];
}

export type Reward =
  | { type: 'xp'; amount: number }
  | { type: 'shells'; amount: number }
  | { type: 'stars'; stars: number; previous: number }
  | { type: 'crown' }
  | { type: 'fish'; id: string }
  | { type: 'levelUp'; level: number; title: string }
  | { type: 'badge'; id: string }
  | { type: 'streak'; count: number }
  | { type: 'floatUsed' }
  | { type: 'goalMet' }
  | { type: 'mission'; id: string };

export interface LevelResult {
  /** Unique per finished run; the same id is never counted twice. */
  resultId: string;
  levelId: string;
  blocksUsed: number;
  usedHint3: boolean;
  hintsUsed: number;
  /** Number of runs/answers in this session including the successful one. */
  attempts: number;
  seconds: number;
}

export interface QuizResult {
  resultId: string;
  world: number;
  score: number;
  total: number;
}

export interface ApplyOutcome {
  state: Profile;
  rewards: Reward[];
}
