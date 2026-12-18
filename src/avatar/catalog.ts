import { levelFromXp, type AvatarConfig, type Profile } from '../progression';

export type Slot = 'hat' | 'goggles' | 'accessory' | 'bg' | 'color';
export interface Item {
  id: string;
  slot: Slot;
  /** Price in shells (0 = free from the start unless `freeAtLevel` is set). */
  price: number;
  /** Learner level that unlocks the item for free (0 = not applicable). */
  freeAtLevel: number;
}

const it = (id: string, slot: Slot, price: number, freeAtLevel = 0): Item => ({
  id,
  slot,
  price,
  freeAtLevel,
});

export const BASES = ['otter', 'seal', 'penguin', 'cat'] as const;

export const COLOR_PALETTES = [
  { main: '#B98B63', shade: '#9C714C', light: '#EBD6BE' },
  { main: '#8FA3B8', shade: '#72879D', light: '#DCE6EF' },
  { main: '#5BB8F5', shade: '#3C9DDD', light: '#CBEBFD' },
  { main: '#FF9A8B', shade: '#E87B6C', light: '#FFE0DA' },
  { main: '#5FD9B0', shade: '#3DBB92', light: '#D2F6E8' },
  { main: '#B6A5FF', shade: '#9686EA', light: '#E6E0FF' },
] as const;
export const BG_COLORS = ['#BDE7FF', '#FFE9D6', '#D2F6E8', '#E6E0FF', '#FFD9E1', '#FFF2B8'] as const;

export const CATALOG: Item[] = [
  ...COLOR_PALETTES.map((_, i) => it(`color-${i}`, 'color', i < 3 ? 0 : 20, 0)),
  ...BG_COLORS.map((_, i) => it(`bg-${i}`, 'bg', i < 2 ? 0 : 10, 0)),
  it('hat-cap', 'hat', 15),
  it('hat-beanie', 'hat', 15),
  it('hat-flower', 'hat', 20),
  it('hat-shell', 'hat', 25),
  it('hat-captain', 'hat', 0, 3),
  it('hat-crown', 'hat', 60, 8),
  it('goggles-round', 'goggles', 20),
  it('goggles-star', 'goggles', 30),
  it('goggles-shades', 'goggles', 0, 2),
  it('goggles-heart', 'goggles', 35),
  it('acc-scarf', 'accessory', 15),
  it('acc-bow', 'accessory', 15),
  it('acc-pearls', 'accessory', 30),
  it('acc-medal', 'accessory', 0, 5),
  it('acc-leaf', 'accessory', 10),
];
export const ITEM_BY_ID: Record<string, Item> = Object.fromEntries(CATALOG.map((i) => [i.id, i]));
export const itemsOf = (slot: Slot) => CATALOG.filter((i) => i.slot === slot);

export const colorId = (i: number) => `color-${i}`;
export const bgId = (i: number) => `bg-${i}`;

export function isOwned(profile: Pick<Profile, 'owned' | 'xp'>, id: string | null): boolean {
  if (!id) return true;
  const item = ITEM_BY_ID[id];
  if (!item) return false;
  if (item.price === 0 && item.freeAtLevel === 0) return true;
  if (profile.owned.includes(id)) return true;
  return item.freeAtLevel > 0 && levelFromXp(profile.xp) >= item.freeAtLevel;
}

/** Every equipped item must be owned; unowned ones are dropped (used after imports/previews). */
export function sanitizeAvatar(a: AvatarConfig, profile: Pick<Profile, 'owned' | 'xp'>): AvatarConfig {
  return {
    ...a,
    hat: isOwned(profile, a.hat) ? a.hat : null,
    goggles: isOwned(profile, a.goggles) ? a.goggles : null,
    accessory: isOwned(profile, a.accessory) ? a.accessory : null,
    color: isOwned(profile, colorId(a.color)) ? a.color : 0,
    bg: isOwned(profile, bgId(a.bg)) ? a.bg : 0,
  };
}
