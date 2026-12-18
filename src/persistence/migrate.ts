import { createProfile, SCHEMA_VERSION, type Profile } from '../progression';
import { profileSchema } from './schema';

/**
 * Brings any stored/imported profile object up to the current `schemaVersion`.
 * v0 (early prototype): `{ id, name, xp, levels: { [levelId]: stars }, fish? }`.
 */
export function migrateProfile(raw: unknown): Profile {
  if (typeof raw !== 'object' || raw === null) throw new Error('Profile data is not an object');
  let data = raw as Record<string, unknown>;
  const version = typeof data.schemaVersion === 'number' ? data.schemaVersion : 0;
  if (version > SCHEMA_VERSION) throw new Error(`Profile was saved by a newer version (${version})`);
  if (version === 0) {
    if (typeof data.xp !== 'number' || typeof data.id !== 'string')
      throw new Error('Profile data is invalid: unknown format');
    data = migrateV0(data);
  }
  const parsed = profileSchema.safeParse(data);
  if (!parsed.success) throw new Error('Profile data is invalid: ' + parsed.error.issues[0]?.message);
  return parsed.data as Profile;
}

function migrateV0(old: Record<string, unknown>): Record<string, unknown> {
  const base = createProfile({
    id: String(old.id ?? 'imported'),
    name: String(old.name ?? 'Rako'),
    now: Date.parse('2026-01-01T00:00:00Z'),
    tzOffsetMin: 0,
  });
  const stars = (old.levels && typeof old.levels === 'object' ? old.levels : {}) as Record<string, unknown>;
  const levels: Profile['levels'] = {};
  for (const [id, s] of Object.entries(stars)) {
    const n = Math.max(1, Math.min(3, Number(s) || 1));
    levels[id] = {
      stars: n,
      bestBlocks: 0,
      attempts: 1,
      completions: 1,
      firstTry: false,
      cleanRun: false,
      hintsUsed: 0,
      seconds: 0,
      completedAt: base.createdAt,
    };
  }
  return {
    ...base,
    xp: Math.max(0, Math.floor(Number(old.xp) || 0)),
    fish: Array.isArray(old.fish) ? old.fish.map(String) : [],
    levels,
  };
}
