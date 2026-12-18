import { create } from 'zustand';
import {
  addPlaySeconds,
  applyJumpTest,
  applyLevelResult,
  applyQuizResult,
  buyItem,
  buyStreakFloat,
  createProfile,
  ensureDaily,
  type AvatarConfig,
  type LevelResult,
  type Profile,
  type PurchaseResult,
  type QuizResult,
  type Reward,
} from '../progression';
import {
  createRepository,
  decodeSaveCode,
  defaultSettings,
  hashSecret,
  newId,
  settingsSchema,
  verifySecret,
  type ResilientRepository,
  type Settings,
  type StorageHealth,
} from '../persistence';
import { setLanguage } from '../i18n';
import { setMusicEnabled, setSfxEnabled } from '../audio/sfx';
import type { UnlockView } from '../curriculum/unlock';

export interface RewardBundle {
  id: number;
  kind: 'level' | 'quiz' | 'jump';
  levelId?: string;
  world?: number;
  rewards: Reward[];
}

interface AppState {
  ready: boolean;
  repo: ResilientRepository | null;
  storage: StorageHealth;
  settings: Settings;
  profiles: Profile[];
  profile: Profile | null;
  /** Latest celebration waiting to be shown on the win screen / toast. */
  lastRewards: RewardBundle | null;
  boot: () => Promise<void>;
  setSettings: (patch: Partial<Settings>) => Promise<void>;
  createProfile: (init: {
    name: string;
    avatar: AvatarConfig;
    dailyGoal: 1 | 3 | 5;
    lock?: string[];
  }) => Promise<Profile>;
  selectProfile: (id: string, lock?: string[]) => Promise<'ok' | 'wrong'>;
  leaveProfile: () => Promise<void>;
  updateProfile: (fn: (p: Profile) => Profile) => Promise<void>;
  setLock: (lock: string[] | null) => Promise<void>;
  deleteProfile: (id: string) => Promise<void>;
  completeLevel: (result: LevelResult) => Promise<Reward[]>;
  completeQuiz: (result: QuizResult) => Promise<Reward[]>;
  jumpTest: (world: number, score: number, resultId: string) => Promise<void>;
  purchase: (
    kind: 'owned' | 'decor' | 'float',
    id: string,
    price: number,
    requiredLevel?: number,
  ) => Promise<PurchaseResult>;
  importFromText: (text: string) => Promise<Profile>;
  clearRewards: () => void;
  recordPlayTime: (seconds: number) => Promise<void>;
}

let rewardId = 0;

function applyDisplay(s: Settings) {
  const el = document.documentElement;
  el.dataset.reduceMotion = String(s.reduceMotion);
  el.dataset.text = s.largeText ? 'large' : 'normal';
  el.dataset.contrast = s.highContrast ? 'high' : 'normal';
}

async function persist(repo: ResilientRepository | null, profile: Profile) {
  if (repo) await repo.saveProfile(profile);
}

export const useApp = create<AppState>((set, get) => ({
  ready: false,
  repo: null,
  storage: 'ok',
  settings: defaultSettings(),
  profiles: [],
  profile: null,
  lastRewards: null,

  async boot() {
    if (get().ready) return;
    const repo = await createRepository();
    repo.onHealth((storage) => set({ storage }));
    const settings = settingsSchema.parse(await repo.loadSettings());
    const profiles = await repo.listProfiles();
    const current = profiles.find((p) => p.id === settings.currentProfileId && !p.lock) ?? null;
    setLanguage(settings.lang);
    setSfxEnabled(settings.sfx);
    applyDisplay(settings);
    set({
      ready: true,
      repo,
      storage: repo.health,
      settings,
      profiles,
      profile: current ? ensureDaily(current, Date.now()) : null,
    });
  },

  async setSettings(patch) {
    const settings = { ...get().settings, ...patch };
    set({ settings });
    applyDisplay(settings);
    if (patch.lang) setLanguage(patch.lang);
    if (patch.sfx !== undefined) setSfxEnabled(patch.sfx);
    if (patch.music !== undefined) setMusicEnabled(patch.music);
    await get().repo?.saveSettings(settings);
  },

  async createProfile(init) {
    const { repo } = get();
    let p = createProfile({
      id: newId(),
      name: init.name.trim().slice(0, 24),
      avatar: init.avatar,
      dailyGoal: init.dailyGoal,
      now: Date.now(),
    });
    if (init.lock && init.lock.length === 3) p = { ...p, lock: await hashSecret(init.lock.join('-')) };
    await persist(repo, p);
    set((s) => ({ profiles: [...s.profiles, p], profile: p }));
    await get().setSettings({ currentProfileId: p.id });
    return p;
  },

  async selectProfile(id, lock) {
    const p = get().profiles.find((x) => x.id === id);
    if (!p) return 'wrong';
    if (p.lock && !(lock && (await verifySecret(lock.join('-'), p.lock)))) return 'wrong';
    set({ profile: ensureDaily(p, Date.now()) });
    await get().setSettings({ currentProfileId: id });
    return 'ok';
  },

  async leaveProfile() {
    set({ profile: null });
    await get().setSettings({ currentProfileId: null });
  },

  async updateProfile(fn) {
    const cur = get().profile;
    if (!cur) return;
    const next = fn(cur);
    set((s) => ({ profile: next, profiles: s.profiles.map((p) => (p.id === next.id ? next : p)) }));
    await persist(get().repo, next);
  },

  async setLock(lock) {
    const hashed = lock && lock.length === 3 ? await hashSecret(lock.join('-')) : undefined;
    await get().updateProfile((p) => {
      const { lock: _old, ...rest } = p;
      void _old;
      return hashed ? { ...rest, lock: hashed } : rest;
    });
  },

  async deleteProfile(id) {
    await get().repo?.deleteProfile(id);
    const wasCurrent = get().profile?.id === id;
    set((s) => ({ profiles: s.profiles.filter((p) => p.id !== id), profile: wasCurrent ? null : s.profile }));
    if (wasCurrent) await get().setSettings({ currentProfileId: null });
  },

  async completeLevel(result) {
    const cur = get().profile;
    if (!cur) return [];
    const out = applyLevelResult(cur, result, Date.now());
    set((s) => ({
      profile: out.state,
      profiles: s.profiles.map((p) => (p.id === out.state.id ? out.state : p)),
      lastRewards: out.rewards.length
        ? { id: ++rewardId, kind: 'level', levelId: result.levelId, rewards: out.rewards }
        : s.lastRewards,
    }));
    await persist(get().repo, out.state);
    return out.rewards;
  },

  async completeQuiz(result) {
    const cur = get().profile;
    if (!cur) return [];
    const out = applyQuizResult(cur, result, Date.now());
    set((s) => ({
      profile: out.state,
      profiles: s.profiles.map((p) => (p.id === out.state.id ? out.state : p)),
      lastRewards: out.rewards.length
        ? { id: ++rewardId, kind: 'quiz', world: result.world, rewards: out.rewards }
        : s.lastRewards,
    }));
    await persist(get().repo, out.state);
    return out.rewards;
  },

  async jumpTest(world, score, resultId) {
    const cur = get().profile;
    if (!cur) return;
    const out = applyJumpTest(cur, world, score, Date.now(), resultId);
    set((s) => ({
      profile: out.state,
      profiles: s.profiles.map((p) => (p.id === out.state.id ? out.state : p)),
    }));
    await persist(get().repo, out.state);
  },

  async purchase(kind, id, price, requiredLevel) {
    const cur = get().profile;
    if (!cur) return { ok: false, reason: 'poor' };
    const res = kind === 'float' ? buyStreakFloat(cur) : buyItem(cur, kind, id, price, requiredLevel);
    if (res.ok) {
      set((s) => ({
        profile: res.state,
        profiles: s.profiles.map((p) => (p.id === res.state.id ? res.state : p)),
      }));
      await persist(get().repo, res.state);
    }
    return res;
  },

  async importFromText(text) {
    const { repo } = get();
    if (!repo) throw new Error('not ready');
    const trimmed = text.trim();
    const profile = trimmed.startsWith('{')
      ? await repo.importProfile(trimmed)
      : await (async () => {
          const p = decodeSaveCode(trimmed);
          await repo.saveProfile(p);
          return p;
        })();
    set((s) => ({
      profiles: [...s.profiles.filter((p) => p.id !== profile.id), profile],
      profile: ensureDaily(profile, Date.now()),
    }));
    await get().setSettings({ currentProfileId: profile.id });
    return profile;
  },

  clearRewards: () => set({ lastRewards: null }),

  async recordPlayTime(seconds) {
    const cur = get().profile;
    if (!cur || seconds <= 0) return;
    const next = addPlaySeconds(cur, seconds, Date.now());
    set((s) => ({ profile: next, profiles: s.profiles.map((p) => (p.id === next.id ? next : p)) }));
    await persist(get().repo, next);
  },
}));

export const unlockView = (profile: Profile | null, classroom = false): UnlockView => ({
  completed: new Set(profile ? Object.keys(profile.levels) : []),
  quizPassed: new Set(
    profile
      ? Object.entries(profile.quizzes)
          .filter(([, q]) => q.passed)
          .map(([w]) => Number(w))
      : [],
  ),
  jumped: new Set(profile?.jumped ?? []),
  classroom,
});
