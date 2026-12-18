import type { Profile } from '../progression';
import { IndexedDbRepository } from './idb';
import { MemoryRepository, type ProgressRepository } from './repo';
import type { Settings } from './schema';

export type StorageHealth = 'ok' | 'unavailable' | 'full';
type Listener = (h: StorageHealth) => void;

/**
 * Wraps a repository so the app keeps working when browser storage is blocked or full.
 * It falls back to memory and tells the UI so the child can be pointed to the save code.
 */
export class ResilientRepository implements ProgressRepository {
  health: StorageHealth = 'ok';
  private listeners = new Set<Listener>();
  constructor(
    private primary: ProgressRepository,
    private fallback: ProgressRepository = new MemoryRepository(),
  ) {}
  onHealth(l: Listener) {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  }
  private set(h: StorageHealth) {
    if (h === this.health) return;
    this.health = h;
    this.listeners.forEach((l) => l(h));
  }
  private async guard<T>(
    fn: (r: ProgressRepository) => Promise<T>,
    mirror?: (r: ProgressRepository) => Promise<unknown>,
  ): Promise<T> {
    if (this.health === 'unavailable') return fn(this.fallback);
    try {
      const out = await fn(this.primary);
      if (mirror) await mirror(this.fallback).catch(() => undefined);
      return out;
    } catch (e) {
      const name = (e as { name?: string })?.name ?? '';
      this.set(/Quota/i.test(name) ? 'full' : 'unavailable');
      if (mirror) await mirror(this.fallback);
      return fn(this.fallback);
    }
  }
  listProfiles() {
    return this.guard((r) => r.listProfiles());
  }
  loadProfile(id: string) {
    return this.guard((r) => r.loadProfile(id));
  }
  saveProfile(p: Profile) {
    return this.guard(
      (r) => r.saveProfile(p),
      (r) => r.saveProfile(p),
    );
  }
  deleteProfile(id: string) {
    return this.guard(
      (r) => r.deleteProfile(id),
      (r) => r.deleteProfile(id),
    );
  }
  saveWorkspaceDraft(pid: string, lid: string, d: unknown) {
    return this.guard(
      (r) => r.saveWorkspaceDraft(pid, lid, d),
      (r) => r.saveWorkspaceDraft(pid, lid, d),
    );
  }
  loadWorkspaceDraft(pid: string, lid: string) {
    return this.guard((r) => r.loadWorkspaceDraft(pid, lid));
  }
  exportProfile(id: string) {
    return this.guard((r) => r.exportProfile(id));
  }
  importProfile(json: string) {
    return this.guard((r) => r.importProfile(json));
  }
  loadSettings() {
    return this.guard((r) => r.loadSettings());
  }
  saveSettings(s: Settings) {
    return this.guard(
      (r) => r.saveSettings(s),
      (r) => r.saveSettings(s),
    );
  }
}

export async function createRepository(): Promise<ResilientRepository> {
  try {
    if (typeof indexedDB === 'undefined') throw new Error('no indexedDB');
    const idb = new IndexedDbRepository();
    await idb.open();
    return new ResilientRepository(idb);
  } catch {
    const repo = new ResilientRepository(new MemoryRepository());
    repo.health = 'unavailable';
    return repo;
  }
}
