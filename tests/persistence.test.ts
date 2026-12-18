import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import {
  IndexedDbRepository,
  MemoryRepository,
  ResilientRepository,
  SaveCodeError,
  buildDemoProfile,
  decodeSaveCode,
  encodeSaveCode,
  hashSecret,
  migrateProfile,
  parseBackup,
  verifySecret,
  type ProgressRepository,
} from '../src/persistence';
import { createProfile, type Profile } from '../src/progression';

const demo = () => buildDemoProfile();

describe('save code', () => {
  it('round-trips a profile exactly', () => {
    const p = demo();
    const code = encodeSaveCode(p);
    expect(code).toMatch(/^RC1\.[A-Za-z0-9_-]+\.[0-9a-f]{8}$/);
    expect(decodeSaveCode(code)).toEqual(p);
    expect(decodeSaveCode(`  ${code.slice(0, 20)}\n${code.slice(20)} `)).toEqual(p);
  });
  it('is compact enough for a QR code for a typical profile', () => {
    expect(encodeSaveCode(demo()).length).toBeLessThan(2400);
  });
  it('rejects tampered or malformed codes', () => {
    const code = encodeSaveCode(demo());
    const [a, body, sum] = code.split('.');
    const flipped = body.slice(0, 10) + (body[10] === 'A' ? 'B' : 'A') + body.slice(11);
    expect(() => decodeSaveCode(`${a}.${flipped}.${sum}`)).toThrow(SaveCodeError);
    expect(() => decodeSaveCode(`${a}.${body}.00000000`)).toThrowError(/checksum/);
    expect(() => decodeSaveCode('hello')).toThrow(SaveCodeError);
    expect(() => decodeSaveCode('RC2.abc.00000000')).toThrow(SaveCodeError);
  });
});

describe('backup files and migration', () => {
  const repoCases: [string, () => ProgressRepository][] = [
    ['memory', () => new MemoryRepository()],
    ['indexeddb', () => new IndexedDbRepository(`t-${Math.random()}`)],
  ];
  it.each(repoCases)('%s: export then import gives an identical profile', async (_n, make) => {
    const repo = make();
    const p = demo();
    await repo.saveProfile(p);
    const json = await repo.exportProfile(p.id);
    const other = make();
    const imported = await other.importProfile(json);
    expect(imported).toEqual(p);
    expect(await other.loadProfile(p.id)).toEqual(p);
    expect((await other.listProfiles()).map((x) => x.id)).toEqual([p.id]);
  });
  it.each(repoCases)(
    '%s: stores drafts and settings, and deleting a profile removes its drafts',
    async (_n, make) => {
      const repo = make();
      const p = createProfile({ id: 'a', name: 'A', now: 0, tzOffsetMin: 0 });
      await repo.saveProfile(p);
      await repo.saveWorkspaceDraft('a', 'w1l1', { blocks: [1] });
      expect(await repo.loadWorkspaceDraft('a', 'w1l1')).toEqual({ blocks: [1] });
      await repo.saveSettings({ lang: 'en' } as never);
      expect((await repo.loadSettings()).lang).toBe('en');
      await repo.deleteProfile('a');
      expect(await repo.loadProfile('a')).toBeUndefined();
      expect(await repo.loadWorkspaceDraft('a', 'w1l1')).toBeUndefined();
    },
  );
  it('rejects corrupt or hostile import data', () => {
    expect(() => parseBackup('not json')).toThrow();
    expect(() => parseBackup(JSON.stringify({ app: 'rako-code', profile: { id: 'x' } }))).toThrow();
    const p: Profile = demo();
    expect(() => parseBackup(JSON.stringify({ profile: { ...p, xp: -5 }, app: 'rako-code' }))).toThrow();
    expect(() =>
      parseBackup(JSON.stringify({ profile: { ...p, schemaVersion: 99 }, app: 'rako-code' })),
    ).toThrow(/newer/);
  });
  it('migrates an old schemaVersion 0 profile', () => {
    const old = { id: 'old', name: 'Lama', xp: 120, levels: { w1l1: 3, w1l2: 1 }, fish: ['f0'] };
    const p = migrateProfile(old);
    expect(p.schemaVersion).toBe(1);
    expect(p.levels.w1l1.stars).toBe(3);
    expect(p.xp).toBe(120);
    expect(p.fish).toEqual(['f0']);
    expect(p.daily.missions).toHaveLength(3);
  });
});

describe('secrets and resilience', () => {
  it('hashes picture locks with a salt', async () => {
    const a = await hashSecret('fish-shell-star');
    expect(a.hash).not.toContain('fish');
    expect(await verifySecret('fish-shell-star', a)).toBe(true);
    expect(await verifySecret('fish-star-shell', a)).toBe(false);
    expect((await hashSecret('fish-shell-star')).hash).not.toBe(a.hash);
  });
  it('falls back to memory and reports when storage fails', async () => {
    const broken: ProgressRepository = new Proxy({} as ProgressRepository, {
      get: () => async () => {
        throw Object.assign(new Error('blocked'), { name: 'QuotaExceededError' });
      },
    });
    const repo = new ResilientRepository(broken);
    const seen: string[] = [];
    repo.onHealth((h) => seen.push(h));
    const p = demo();
    await repo.saveProfile(p);
    expect(seen).toEqual(['full']);
    expect(await repo.loadProfile(p.id)).toEqual(p);
  });
});

describe('demo profile', () => {
  it('looks like a child around level 12 with a stocked aquarium', () => {
    const p = demo();
    expect(Object.keys(p.levels).length).toBeGreaterThanOrEqual(20);
    expect(p.fish.length).toBeGreaterThanOrEqual(20);
    expect(p.xp).toBeGreaterThan(300);
  });
});
