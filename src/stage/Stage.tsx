import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { Rako } from '../mascot';
import { Fish } from '../art/Fish';
import { buildGrid } from '../engine/world';
import type { BubbleColor, Dir, GridSpec, CanvasSpec, TraceEvent, Segment } from '../engine';
import { fishForOrder } from '../curriculum/fish';

export const BUBBLE_HEX: Record<BubbleColor, string> = {
  sky: '#2EA8F0',
  coral: '#FF8A7A',
  sun: '#FFB800',
  mint: '#2DB48A',
  berry: '#E04E70',
};
const CELL = 64;

export interface StageHandle {
  /** Plays a trace; resolves when it finishes (or is cancelled). */
  play: (
    trace: TraceEvent[],
    opts: { speed: number; onHighlight?: (b: string | null) => void; onEvent?: (e: TraceEvent) => void },
  ) => Promise<void>;
  cancel: () => void;
  reset: () => void;
}

interface Props {
  spec: GridSpec | CanvasSpec;
  seed?: number;
  fishOrder?: number;
  /** Tiny read-only preview. */
  mini?: boolean;
  /** Target drawing for canvas levels (ghost). */
  ghost?: Segment[];
  reduced?: boolean;
  className?: string;
  label?: string;
}

interface Actor {
  x: number;
  y: number;
  dir: Dir;
  heading: number;
  pose: 'idle' | 'swim' | 'cheer' | 'think' | 'encourage';
}

/** SVG stage for both grid and canvas worlds. All motion is driven by an engine trace. */
export const Stage = forwardRef<StageHandle, Props>(function Stage(
  { spec, seed = 1, fishOrder = 0, mini = false, ghost, reduced = false, className, label },
  ref,
) {
  const grid = useMemo(() => (spec.mode === 'grid' ? buildGrid(spec, seed) : null), [spec, seed]);
  const [actor, setActor] = useState<Actor>(() => initialActor(spec, grid));
  const [fish, setFish] = useState<Map<string, 'F' | 'G'>>(() => new Map(grid?.fish ?? []));
  const [segs, setSegs] = useState<Segment[]>([]);
  const [bump, setBump] = useState<{ x: number; y: number } | null>(null);
  const token = useRef(0);

  const reset = () => {
    token.current++;
    setActor(initialActor(spec, grid));
    setFish(new Map(grid?.fish ?? []));
    setSegs([]);
    setBump(null);
  };
  useEffect(reset, [spec, grid]);

  useImperativeHandle(ref, () => ({
    cancel: () => {
      token.current++;
    },
    reset,
    async play(trace, opts) {
      reset();
      const my = ++token.current;
      const delay = Math.max(30, (reduced ? 40 : 320) / opts.speed);
      let a = initialActor(spec, grid);
      let local = new Map(grid?.fish ?? []);
      for (const ev of trace) {
        if (my !== token.current) return;
        opts.onEvent?.(ev);
        switch (ev.t) {
          case 'highlight':
            opts.onHighlight?.(ev.b);
            continue;
          case 'move':
            a = { ...a, x: ev.x, y: ev.y, dir: ev.dir, pose: 'swim' };
            setActor(a);
            break;
          case 'turn':
            a = { ...a, dir: ev.dir ?? a.dir, heading: ev.heading ?? a.heading, pose: 'idle' };
            setActor(a);
            break;
          case 'collect':
            local = new Map(local);
            local.delete(`${ev.x},${ev.y}`);
            setFish(local);
            a = { ...a, pose: 'cheer' };
            setActor(a);
            break;
          case 'draw_segment':
            if (ev.pen)
              setSegs((s) => [
                ...s,
                { x1: ev.x1, y1: ev.y1, x2: ev.x2, y2: ev.y2, color: ev.color } as Segment,
              ]);
            a = { ...a, x: ev.x2, y: ev.y2, heading: ev.heading, pose: 'swim' };
            setActor(a);
            break;
          case 'bump':
            setBump({ x: ev.x, y: ev.y });
            a = { ...a, pose: 'encourage' };
            setActor(a);
            break;
          default:
            continue;
        }
        await new Promise((r) => setTimeout(r, delay));
      }
      if (my === token.current) {
        opts.onHighlight?.(null);
        setActor((x) => ({ ...x, pose: 'idle' }));
      }
    },
  }));

  if (spec.mode === 'canvas') {
    const S = 400;
    return (
      <svg viewBox={`0 0 ${S} ${S}`} className={className} role="img" aria-label={label}>
        <rect width={S} height={S} rx={28} fill="#E3F4FF" />
        {Array.from({ length: 9 }, (_, i) => (
          <g key={i}>
            <rect x={(i + 1) * 40 - 0.5} y={0} width={1} height={S} fill="#D4EAF9" />
            <rect x={0} y={(i + 1) * 40 - 0.5} width={S} height={1} fill="#D4EAF9" />
          </g>
        ))}
        {ghost?.map((g, i) => (
          <BubbleTrail key={`g${i}`} s={g} ghost />
        ))}
        {segs.map((s, i) => (
          <BubbleTrail key={i} s={s} />
        ))}
        <g transform={`translate(${actor.x} ${actor.y})`}>
          <circle r={14} fill="#145FA8" opacity={0.18} />
          <g transform={`rotate(${actor.heading})`}>
            <path d="M0 -20 L11 6 L0 0 L-11 6 Z" fill="#FFD45E" />
          </g>
        </g>
        {!mini && (
          <g transform={`translate(${actor.x - 26} ${actor.y - 62})`}>
            <Rako pose="swim" size={52} animated={false} />
          </g>
        )}
      </svg>
    );
  }

  const g = grid!;
  const W = g.w * CELL;
  const H = g.h * CELL;
  const dark = g.dark;
  const fishInfo0 = fishForOrder(fishOrder);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} role="img" aria-label={label}>
      <rect width={W} height={H} rx={24} fill={dark ? '#0A1E43' : '#BDE7FF'} />
      {g.walls.map((row, y) =>
        row.map((wall, x) => {
          const hidden =
            dark && Math.abs(actor.x - x) + Math.abs(actor.y - y) > 1 && !(g.nest.x === x && g.nest.y === y);
          if (wall)
            return (
              <rect
                key={`${x},${y}`}
                x={x * CELL + 2}
                y={y * CELL + 2}
                width={CELL - 4}
                height={CELL - 4}
                rx={16}
                fill={dark ? '#213762' : '#2FA58D'}
                opacity={0.95}
              />
            );
          return (
            <rect
              key={`${x},${y}`}
              x={x * CELL + 3}
              y={y * CELL + 3}
              width={CELL - 6}
              height={CELL - 6}
              rx={14}
              fill={hidden ? '#14294F' : dark ? '#2B4373' : '#FFE9D6'}
            />
          );
        }),
      )}
      <Nest x={g.nest.x * CELL + CELL / 2} y={g.nest.y * CELL + CELL / 2} />
      {[...fish.entries()].map(([k, kind]) => {
        const [fx, fy] = k.split(',').map(Number);
        if (dark && Math.abs(actor.x - fx) + Math.abs(actor.y - fy) > 1) return null;
        return (
          <g
            key={k}
            transform={`translate(${fx * CELL + 8} ${fy * CELL + 16})`}
            className={kind === 'G' ? 'rk-twinkle' : undefined}
          >
            {kind === 'G' && <circle cx={24} cy={16} r={26} fill="#FFD45E" opacity={0.28} />}
            <Fish species={fishInfo0.species} variant={fishInfo0.variant} size={48} />
          </g>
        );
      })}
      {bump && (
        <circle
          cx={bump.x * CELL + CELL / 2}
          cy={bump.y * CELL + CELL / 2}
          r={26}
          fill="#FF8A7A"
          opacity={0.4}
        />
      )}
      <g
        style={{
          transform: `translate(${actor.x * CELL + CELL / 2 - 30}px, ${actor.y * CELL + CELL / 2 - 34}px)`,
          transition: reduced ? 'none' : 'transform 0.28s ease',
        }}
      >
        <Rako
          pose={actor.pose}
          size={60}
          animated={!reduced}
          lookAt={{
            x: actor.dir === 'E' ? 1 : actor.dir === 'W' ? -1 : 0,
            y: actor.dir === 'S' ? 1 : actor.dir === 'N' ? -1 : 0,
          }}
        />
      </g>
    </svg>
  );
});

function initialActor(spec: GridSpec | CanvasSpec, grid: ReturnType<typeof buildGrid> | null): Actor {
  if (spec.mode === 'canvas')
    return { x: spec.start.x, y: spec.start.y, dir: 'N', heading: spec.start.heading, pose: 'idle' };
  return { x: grid!.start.x, y: grid!.start.y, dir: grid!.dir, heading: 0, pose: 'idle' };
}

/** Bubble trail: a row of overlapping circles along the segment (no stroke). */
function BubbleTrail({ s, ghost = false }: { s: Segment; ghost?: boolean }) {
  const len = Math.hypot(s.x2 - s.x1, s.y2 - s.y1);
  const n = Math.max(1, Math.round(len / 5));
  const hex = ghost ? '#8AA5BC' : BUBBLE_HEX[(s as { color?: BubbleColor }).color ?? 'sky'];
  return (
    <g opacity={ghost ? 0.4 : 1}>
      {Array.from({ length: n + 1 }, (_, i) => (
        <circle
          key={i}
          cx={s.x1 + ((s.x2 - s.x1) * i) / n}
          cy={s.y1 + ((s.y2 - s.y1) * i) / n}
          r={ghost ? 2.6 : 3.6}
          fill={hex}
        />
      ))}
    </g>
  );
}

function Nest({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={12} rx={24} ry={12} fill="#C9A27A" />
      <ellipse cx={0} cy={9} rx={21} ry={9} fill="#E7C79C" />
      <ellipse cx={0} cy={8} rx={14} ry={5.5} fill="#B98B63" />
      <circle cx={-6} cy={6} r={3} fill="#FFF7EA" />
      <circle cx={5} cy={7} r={3} fill="#FFF7EA" />
    </g>
  );
}
