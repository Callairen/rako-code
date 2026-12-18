import Dexie, { type EntityTable } from 'dexie';
import type { Profile } from '../progression';
import { migrateProfile } from './migrate';
import { parseBackup, serializeBackup, type ProgressRepository } from './repo';
import type { Settings } from './schema';

interface DraftRow {
  key: string;
  profileId: string;
  draft: unknown;
}
interface MetaRow {
  key: string;
  value: unknown;
}

class RakoDb extends Dexie {
  profiles!: EntityTable<Profile, 'id'>;
  drafts!: EntityTable<DraftRow, 'key'>;
  meta!: EntityTable<MetaRow, 'key'>;
  constructor(name: string) {
    super(name);
    this.version(1).stores({ profiles: 'id', drafts: 'key, profileId', meta: 'key' });
  }
}

export class IndexedDbRepository implements ProgressRepository {
  private db: RakoDb;
  constructor(name = 'rako-code') {
    this.db = new RakoDb(name);
  }
  /** Throws if IndexedDB is unavailable or blocked, so the caller can fall back. */
  async open() {
    await this.db.open();
  }
  async listProfiles() {
    const rows = await this.db.profiles.toArray();
    return rows.flatMap((r) => {
      try {
        return [migrateProfile(r)];
      } catch {
        return [];
      }
    });
  }
  async loadProfile(id: string) {
    const row = await this.db.profiles.get(id);
    return row ? migrateProfile(row) : undefined;
  }
  async saveProfile(profile: Profile) {
    await this.db.profiles.put(structuredClone(profile));
  }
  async deleteProfile(id: string) {
    await this.db.transaction('rw', this.db.profiles, this.db.drafts, async () => {
      await this.db.profiles.delete(id);
      await this.db.drafts.where('profileId').equals(id).delete();
    });
  }
  async saveWorkspaceDraft(profileId: string, levelId: string, draft: unknown) {
    await this.db.drafts.put({ key: `${profileId}:${levelId}`, profileId, draft });
  }
  async loadWorkspaceDraft(profileId: string, levelId: string) {
    return (await this.db.drafts.get(`${profileId}:${levelId}`))?.draft;
  }
  async exportProfile(id: string) {
    const p = await this.loadProfile(id);
    if (!p) throw new Error('Profile not found');
    return serializeBackup(p);
  }
  async importProfile(json: string) {
    const p = parseBackup(json);
    await this.saveProfile(p);
    return p;
  }
  async loadSettings() {
    return ((await this.db.meta.get('settings'))?.value as Partial<Settings>) ?? {};
  }
  async saveSettings(s: Settings) {
    await this.db.meta.put({ key: 'settings', value: s });
  }
}
