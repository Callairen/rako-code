import type { Profile } from '../progression';
import { migrateProfile } from './migrate';
import type { Settings } from './schema';

/** Storage seam. Only a local implementation exists; a cloud one could be added later. */
export interface ProgressRepository {
  listProfiles(): Promise<Profile[]>;
  loadProfile(id: string): Promise<Profile | undefined>;
  saveProfile(profile: Profile): Promise<void>;
  deleteProfile(id: string): Promise<void>;
  saveWorkspaceDraft(profileId: string, levelId: string, draft: unknown): Promise<void>;
  loadWorkspaceDraft(profileId: string, levelId: string): Promise<unknown | undefined>;
  /** JSON text of a `.json` backup file. */
  exportProfile(id: string): Promise<string>;
  /** Accepts the text of a backup file; validates and migrates before saving. */
  importProfile(json: string): Promise<Profile>;
  loadSettings(): Promise<Partial<Settings>>;
  saveSettings(settings: Settings): Promise<void>;
}

export const BACKUP_APP = 'rako-code';

export function serializeBackup(profile: Profile): string {
  return JSON.stringify({ app: BACKUP_APP, exportedAt: new Date().toISOString(), profile }, null, 2);
}

export function parseBackup(json: string): Profile {
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    throw new Error('The file is not valid JSON');
  }
  const obj = data as { app?: string; profile?: unknown };
  if (obj && obj.app === BACKUP_APP && obj.profile) return migrateProfile(obj.profile);
  return migrateProfile(data);
}

export class MemoryRepository implements ProgressRepository {
  private profiles = new Map<string, Profile>();
  private drafts = new Map<string, unknown>();
  private settings: Partial<Settings> = {};
  async listProfiles() {
    return [...this.profiles.values()].map((p) => structuredClone(p));
  }
  async loadProfile(id: string) {
    const p = this.profiles.get(id);
    return p ? structuredClone(p) : undefined;
  }
  async saveProfile(profile: Profile) {
    this.profiles.set(profile.id, structuredClone(profile));
  }
  async deleteProfile(id: string) {
    this.profiles.delete(id);
    for (const k of [...this.drafts.keys()]) if (k.startsWith(`${id}:`)) this.drafts.delete(k);
  }
  async saveWorkspaceDraft(profileId: string, levelId: string, draft: unknown) {
    this.drafts.set(`${profileId}:${levelId}`, draft);
  }
  async loadWorkspaceDraft(profileId: string, levelId: string) {
    return this.drafts.get(`${profileId}:${levelId}`);
  }
  async exportProfile(id: string) {
    const p = this.profiles.get(id);
    if (!p) throw new Error('Profile not found');
    return serializeBackup(p);
  }
  async importProfile(json: string) {
    const p = parseBackup(json);
    await this.saveProfile(p);
    return p;
  }
  async loadSettings() {
    return { ...this.settings };
  }
  async saveSettings(s: Settings) {
    this.settings = { ...s };
  }
}
