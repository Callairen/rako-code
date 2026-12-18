/** Deterministic reward fish: 54 level fish + 6 rare quiz fish = 60 unique fish. */
export const SPECIES = [
  'clown',
  'tang',
  'puffer',
  'ray',
  'seahorse',
  'lantern',
  'angel',
  'moon',
  'eel',
  'needle',
  'betta',
  'goby',
] as const;
export type Species = (typeof SPECIES)[number];

export interface FishInfo {
  id: string;
  species: Species;
  /** Palette index 0..5 (5 = rare). */
  variant: number;
  rare: boolean;
}

export const LEVEL_FISH_COUNT = 54;
export const RARE_SPECIES: Species[] = ['lantern', 'ray', 'seahorse', 'angel', 'puffer', 'moon'];

export function fishForOrder(order: number): FishInfo {
  return {
    id: `f${order}`,
    species: SPECIES[order % SPECIES.length],
    variant: Math.floor(order / SPECIES.length),
    rare: false,
  };
}
export function rareFishForWorld(world: number): FishInfo {
  return { id: `r${world}`, species: RARE_SPECIES[world - 1], variant: 5, rare: true };
}
export function fishInfo(id: string): FishInfo | undefined {
  if (/^f\d+$/.test(id)) {
    const n = Number(id.slice(1));
    return n < LEVEL_FISH_COUNT ? fishForOrder(n) : undefined;
  }
  const m = /^r([1-6])$/.exec(id);
  return m ? rareFishForWorld(Number(m[1])) : undefined;
}
export const ALL_FISH_IDS: string[] = [
  ...Array.from({ length: LEVEL_FISH_COUNT }, (_, i) => `f${i}`),
  ...[1, 2, 3, 4, 5, 6].map((w) => `r${w}`),
];
