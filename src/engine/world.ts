import type { CanvasSpec, Dir, GridSpec, Segment } from './types';

export const DIRS: Dir[] = ['N', 'E', 'S', 'W'];
export const DELTA: Record<Dir, [number, number]> = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] };
export const turnLeft = (d: Dir): Dir => DIRS[(DIRS.indexOf(d) + 3) % 4];
export const turnRight = (d: Dir): Dir => DIRS[(DIRS.indexOf(d) + 1) % 4];

/** Deterministic PRNG so random-map levels are reproducible per seed. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface GridWorld {
  w: number;
  h: number;
  walls: boolean[][];
  start: { x: number; y: number };
  nest: { x: number; y: number };
  dir: Dir;
  /** key "x,y" -> fish kind */
  fish: Map<string, 'F' | 'G'>;
  dark: boolean;
  goalFish: 'all' | 'glow';
}

export const cellKey = (x: number, y: number) => `${x},${y}`;

export function buildGrid(spec: GridSpec, seed = 1): GridWorld {
  const h = spec.rows.length;
  const w = Math.max(...spec.rows.map((r) => r.length));
  const walls: boolean[][] = [];
  const fish = new Map<string, 'F' | 'G'>();
  let start = { x: 0, y: 0 };
  let nest = { x: 0, y: 0 };
  for (let y = 0; y < h; y++) {
    walls.push([]);
    for (let x = 0; x < w; x++) {
      const ch = spec.rows[y][x] ?? '#';
      walls[y].push(ch === '#');
      if (ch === 'S') start = { x, y };
      if (ch === 'N') nest = { x, y };
      if (ch === 'F' || ch === 'G') fish.set(cellKey(x, y), ch);
    }
  }
  const world: GridWorld = {
    w,
    h,
    walls,
    start,
    nest,
    dir: spec.dir,
    fish,
    dark: !!spec.dark,
    goalFish: spec.goalFish ?? 'all',
  };
  if (spec.randomFish) {
    const rng = mulberry32(seed * 7919 + 13);
    const pool = spec.randomFish.on === 'route' ? shortestRoute(world) : allPathCells(world);
    const free = pool.filter(
      (c) =>
        !(c.x === start.x && c.y === start.y) &&
        !(c.x === nest.x && c.y === nest.y) &&
        !fish.has(cellKey(c.x, c.y)),
    );
    for (let n = 0; n < spec.randomFish.count && free.length; n++) {
      const idx = Math.floor(rng() * free.length);
      const [c] = free.splice(idx, 1);
      fish.set(cellKey(c.x, c.y), spec.randomFish.kind ?? 'F');
    }
  }
  return world;
}

function allPathCells(w: GridWorld) {
  const out: { x: number; y: number }[] = [];
  for (let y = 0; y < w.h; y++) for (let x = 0; x < w.w; x++) if (!w.walls[y][x]) out.push({ x, y });
  return out;
}

export function shortestRoute(w: GridWorld): { x: number; y: number }[] {
  const prev = new Map<string, string | null>([[cellKey(w.start.x, w.start.y), null]]);
  const q = [w.start];
  while (q.length) {
    const c = q.shift()!;
    if (c.x === w.nest.x && c.y === w.nest.y) break;
    for (const [dx, dy] of Object.values(DELTA)) {
      const nx = c.x + dx;
      const ny = c.y + dy;
      if (nx < 0 || ny < 0 || nx >= w.w || ny >= w.h || w.walls[ny][nx]) continue;
      const k = cellKey(nx, ny);
      if (prev.has(k)) continue;
      prev.set(k, cellKey(c.x, c.y));
      q.push({ x: nx, y: ny });
    }
  }
  const route: { x: number; y: number }[] = [];
  let k: string | null | undefined = cellKey(w.nest.x, w.nest.y);
  while (k) {
    const [x, y] = k.split(',').map(Number);
    route.unshift({ x, y });
    k = prev.get(k);
  }
  return route;
}

export const isPath = (w: GridWorld, x: number, y: number) =>
  x >= 0 && y >= 0 && x < w.w && y < w.h && !w.walls[y][x];

// ---- Canvas drawing comparison -------------------------------------------------

export const CANVAS_SIZE = 400;

function distToSegment(px: number, py: number, s: Segment): number {
  const dx = s.x2 - s.x1;
  const dy = s.y2 - s.y1;
  const len2 = dx * dx + dy * dy;
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((px - s.x1) * dx + (py - s.y1) * dy) / len2));
  return Math.hypot(px - (s.x1 + t * dx), py - (s.y1 + t * dy));
}

function samples(segs: Segment[]): { x: number; y: number }[] {
  const pts: { x: number; y: number }[] = [];
  for (const s of segs) {
    const len = Math.hypot(s.x2 - s.x1, s.y2 - s.y1);
    const n = Math.max(1, Math.ceil(len / 8));
    for (let i = 0; i <= n; i++)
      pts.push({ x: s.x1 + ((s.x2 - s.x1) * i) / n, y: s.y1 + ((s.y2 - s.y1) * i) / n });
  }
  return pts;
}

/** Compares two drawings as sets of segments with tolerance (not pixels). */
export function drawingsMatch(a: Segment[], b: Segment[], tolerance = 6, matchColor = false): boolean {
  if (a.length === 0 || b.length === 0) return a.length === b.length;
  const covered = (from: Segment[], by: Segment[]) =>
    samples(from).every((p) => by.some((s) => distToSegment(p.x, p.y, s) <= tolerance));
  if (!covered(a, b) || !covered(b, a)) return false;
  if (!matchColor) return true;
  const colorsOf = (segs: Segment[]) => new Set(segs.map((s) => s.color));
  const ca = colorsOf(a);
  const cb = colorsOf(b);
  return ca.size === cb.size && [...ca].every((c) => cb.has(c));
}

export const canvasStart = (spec: CanvasSpec) => ({ ...spec.start });
