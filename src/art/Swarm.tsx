import { useMemo } from 'react';
import { SPECIES } from '../curriculum/fish';
import { Fish } from './Fish';

/** Decorative fish drifting at different depths (parallax). Hidden for reduced motion via CSS. */
export function FishSwarm({
  count = 6,
  seed = 1,
  className = '',
  maxHeight = 100,
}: {
  count?: number;
  seed?: number;
  className?: string;
  maxHeight?: number;
}) {
  const weak =
    typeof navigator !== 'undefined' &&
    ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) <= 2;
  const n = weak ? Math.ceil(count / 2) : count;
  const fish = useMemo(
    () =>
      Array.from({ length: n }, (_, i) => {
        const r = (k: number) => ((Math.sin((seed + i * 7.31) * (k + 1.7)) + 1) / 2) % 1;
        const depth = 0.4 + r(1) * 0.6;
        return {
          i,
          species: SPECIES[Math.floor(r(2) * SPECIES.length)],
          variant: Math.floor(r(3) * 5),
          top: r(4) * (maxHeight - 12),
          size: 34 + depth * 38,
          dur: 38 - depth * 18 + r(5) * 10,
          delay: -r(6) * 40,
          rev: i % 2 === 1,
          opacity: 0.55 + depth * 0.45,
        };
      }),
    [n, seed, maxHeight],
  );
  return (
    <div
      className={`pointer-events-none absolute inset-x-0 overflow-hidden ${className}`}
      style={{ height: `${maxHeight}%`, top: 0 }}
      aria-hidden="true"
    >
      {fish.map((f) => (
        <div
          key={f.i}
          className="absolute left-0"
          style={{
            top: `${f.top}%`,
            opacity: f.opacity,
            animation: `${f.rev ? 'rk-drift-rev' : 'rk-drift'} ${f.dur}s linear ${f.delay}s infinite`,
          }}
        >
          <Fish species={f.species} variant={f.variant} size={f.size} />
        </div>
      ))}
    </div>
  );
}

export function BubbleRise({ count = 8, className = '' }: { count?: number; className?: string }) {
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-white/60"
          style={{
            left: `${(i * 97) % 100}%`,
            bottom: `${(i * 31) % 40}%`,
            width: 8 + ((i * 7) % 14),
            height: 8 + ((i * 7) % 14),
            animation: `rk-rise ${5 + (i % 4)}s ease-in ${-i}s infinite`,
          }}
        />
      ))}
    </div>
  );
}
