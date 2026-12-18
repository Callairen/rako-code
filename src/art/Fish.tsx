import { memo } from 'react';
import type { Species } from '../curriculum/fish';

/** 12 original lineless fish species. Every shape is a filled path; depth comes from shade shapes. */
export interface FishPalette {
  body: string;
  accent: string;
  shade: string;
  glow?: string;
}
export const FISH_PALETTES: FishPalette[] = [
  { body: '#FF8A7A', accent: '#FFFFFF', shade: '#E36F60' },
  { body: '#FFD45E', accent: '#FF8A7A', shade: '#E5B33E' },
  { body: '#43D3A6', accent: '#FFE9D6', shade: '#2DB48A' },
  { body: '#FF6B8B', accent: '#FFE9D6', shade: '#E04E70' },
  { body: '#A99BFF', accent: '#FFD45E', shade: '#8A7BE8' },
  { body: '#FFF1A8', accent: '#FF8A7A', shade: '#F2D56A', glow: '#FFD45E' },
];

const EYE = '#12324F';

function Eye({ x, y, r = 4 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r + 1.6} fill="#fff" />
      <circle cx={x + 0.6} cy={y} r={r} fill={EYE} />
      <circle cx={x - 0.6} cy={y - 1.4} r={r * 0.35} fill="#fff" />
    </g>
  );
}

function Shape({ species, p }: { species: Species; p: FishPalette }) {
  switch (species) {
    case 'clown':
      return (
        <g>
          <path d="M20 30 L2 14 Q-2 30 2 46 Z" fill={p.shade} />
          <ellipse cx={52} cy={32} rx={34} ry={22} fill={p.shade} />
          <ellipse cx={51} cy={30} rx={33} ry={21} fill={p.body} />
          <path d="M38 12 Q40 30 38 50 L46 50 Q48 30 46 12 Z" fill={p.accent} />
          <path d="M60 11 Q63 30 60 51 L67 50 Q70 30 67 12 Z" fill={p.accent} />
          <path d="M44 10 Q58 -2 74 14 Q60 10 44 10 Z" fill={p.shade} />
          <Eye x={78} y={26} />
        </g>
      );
    case 'tang':
      return (
        <g>
          <path d="M18 30 L0 12 Q4 30 0 48 Z" fill="#FFD45E" />
          <ellipse cx={52} cy={30} rx={32} ry={25} fill={p.shade} />
          <ellipse cx={51} cy={29} rx={31} ry={24} fill={p.body} />
          <path d="M30 18 Q50 8 72 24 Q60 40 38 36 Q24 30 30 18 Z" fill={p.accent} opacity={0.0} />
          <path d="M40 22 Q62 12 76 28 Q56 38 42 34 Z" fill={p.shade} />
          <path d="M34 6 Q56 -6 78 10 Q56 8 34 6 Z" fill="#FFD45E" />
          <Eye x={76} y={24} />
        </g>
      );
    case 'puffer':
      return (
        <g>
          <path d="M14 30 L2 18 Q6 30 2 42 Z" fill={p.shade} />
          <circle cx={50} cy={32} r={28} fill={p.shade} />
          <circle cx={49} cy={30} r={27} fill={p.body} />
          <ellipse cx={52} cy={44} rx={20} ry={11} fill={p.accent} opacity={0.85} />
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M${28 + i * 11} ${6 + Math.abs(2 - i) * 2} l3 -7 l3 7 Z`} fill={p.shade} />
          ))}
          <ellipse cx={46} cy={36} rx={7} ry={4} fill={p.shade} />
          <Eye x={66} y={24} r={4.5} />
          <ellipse cx={80} cy={34} rx={3.6} ry={2.4} fill={p.shade} />
        </g>
      );
    case 'ray':
      return (
        <g>
          <path d="M4 34 L24 31 L24 36 Z" fill={p.shade} />
          <path d="M16 32 Q34 -2 52 4 Q82 10 94 32 Q82 54 52 58 Q34 62 16 32 Z" fill={p.shade} />
          <path d="M18 31 Q34 0 52 6 Q80 12 91 31 Q80 50 52 55 Q34 60 18 31 Z" fill={p.body} />
          <ellipse cx={58} cy={30} rx={18} ry={12} fill={p.accent} opacity={0.5} />
          <Eye x={74} y={24} r={3.4} />
          <circle cx={84} cy={34} r={1.4} fill={p.shade} />
        </g>
      );
    case 'seahorse':
      return (
        <g>
          <path
            d="M44 6 Q62 -2 64 16 Q64 24 56 28 Q64 36 60 50 Q56 62 42 60 Q32 58 36 50 Q46 52 48 44 Q48 34 38 28 Q32 18 44 6 Z"
            fill={p.shade}
          />
          <path
            d="M44 8 Q60 2 62 16 Q62 22 54 26 Q62 36 58 48 Q54 59 42 57 Q36 55 38 50 Q46 50 46 44 Q46 34 38 28 Q33 18 44 8 Z"
            fill={p.body}
          />
          <path d="M70 12 L90 18 Q82 24 66 20 Z" fill={p.shade} />
          <path d="M40 10 Q34 -2 46 -2 Q40 4 44 8 Z" fill={p.accent} />
          <circle cx={56} cy={14} r={3.4} fill="#fff" />
          <circle cx={56.6} cy={14} r={2.4} fill={EYE} />
          <path d="M36 30 Q30 40 38 46 Q32 38 38 30 Z" fill={p.accent} />
        </g>
      );
    case 'lantern':
      return (
        <g>
          <path d="M20 32 L2 14 Q6 32 2 50 Z" fill={p.shade} />
          <ellipse cx={52} cy={36} rx={34} ry={20} fill={p.shade} />
          <ellipse cx={51} cy={35} rx={33} ry={19} fill={p.body} />
          <path d="M70 18 Q76 0 62 -2 Q58 -2 60 4 Q68 4 66 18 Z" fill={p.shade} />
          <circle cx={62} cy={-2} r={9} fill="#FFD45E" opacity={0.35} />
          <circle cx={62} cy={-2} r={5.5} fill="#FFF3B8" />
          <circle cx={42} cy={42} r={2} fill="#FFF3B8" />
          <circle cx={52} cy={44} r={2} fill="#FFF3B8" />
          <circle cx={62} cy={44} r={2} fill="#FFF3B8" />
          <Eye x={78} y={32} r={3.6} />
          <path d="M80 44 Q88 46 90 40 Q86 52 78 50 Z" fill={p.accent} />
        </g>
      );
    case 'angel':
      return (
        <g>
          <path d="M16 30 L0 18 Q4 30 0 42 Z" fill={p.shade} />
          <path d="M30 26 Q44 -8 62 -4 Q56 14 62 22 Z" fill={p.accent} />
          <path d="M30 40 Q44 76 62 72 Q56 54 62 44 Z" fill={p.accent} />
          <path d="M22 32 Q40 4 66 12 Q92 22 92 34 Q88 52 66 58 Q40 62 22 32 Z" fill={p.shade} />
          <path d="M24 32 Q42 8 66 14 Q88 24 88 34 Q84 50 66 55 Q42 58 24 32 Z" fill={p.body} />
          <path d="M44 16 Q52 32 44 52 L52 54 Q60 32 52 14 Z" fill={p.shade} />
          <Eye x={74} y={28} r={3.6} />
        </g>
      );
    case 'moon':
      return (
        <g>
          <path d="M18 32 L4 20 Q8 32 4 44 Z" fill={p.shade} />
          <path d="M44 2 L52 -10 L60 2 Z" fill={p.shade} />
          <path d="M44 62 L52 74 L60 62 Z" fill={p.shade} />
          <ellipse cx={52} cy={32} rx={32} ry={29} fill={p.shade} />
          <ellipse cx={51} cy={31} rx={31} ry={28} fill={p.body} />
          <ellipse cx={54} cy={44} rx={22} ry={12} fill={p.accent} opacity={0.5} />
          <Eye x={70} y={24} r={4} />
          <ellipse cx={80} cy={36} rx={4} ry={2.4} fill={p.shade} />
        </g>
      );
    case 'eel':
      return (
        <g>
          <path
            d="M2 40 Q16 56 30 38 Q44 20 58 38 Q72 56 82 36 L86 26 Q90 22 94 26 Q96 38 86 46 Q70 66 56 46 Q44 30 32 46 Q16 66 2 48 Z"
            fill={p.shade}
          />
          <path
            d="M3 40 Q16 53 30 36 Q44 18 58 36 Q72 54 82 34 L86 25 Q90 21 93 25 Q94 36 85 44 Q70 62 56 44 Q44 28 32 44 Q16 62 3 46 Z"
            fill={p.body}
          />
          <circle cx={85} cy={28} r={2.8} fill="#fff" />
          <circle cx={85.5} cy={28} r={1.8} fill={EYE} />
          <circle cx={36} cy={34} r={2.2} fill={p.accent} />
          <circle cx={62} cy={42} r={2.2} fill={p.accent} />
        </g>
      );
    case 'needle':
      return (
        <g>
          <path d="M14 30 L0 18 Q4 30 0 42 Z" fill={p.shade} />
          <path d="M12 32 Q20 20 48 22 L98 30 L48 40 Q20 44 12 32 Z" fill={p.shade} />
          <path d="M14 31 Q22 22 48 24 L96 30 L48 38 Q22 41 14 31 Z" fill={p.body} />
          <path d="M30 24 Q36 12 46 22 Z" fill={p.shade} />
          <path d="M28 32 Q44 36 62 33 Q44 30 28 32 Z" fill={p.accent} opacity={0.8} />
          <Eye x={58} y={29} r={3} />
        </g>
      );
    case 'betta':
      return (
        <g>
          <path d="M26 30 Q-6 -6 0 30 Q-6 66 26 36 Z" fill={p.accent} />
          <path d="M26 31 Q4 6 6 30 Q4 56 26 35 Z" fill={p.body} />
          <path d="M44 38 Q56 70 76 62 Q62 52 62 40 Z" fill={p.accent} />
          <path d="M42 22 Q54 -6 78 8 Q62 12 62 24 Z" fill={p.accent} />
          <ellipse cx={58} cy={32} rx={24} ry={16} fill={p.shade} />
          <ellipse cx={57} cy={31} rx={23} ry={15} fill={p.body} />
          <Eye x={70} y={28} r={3.2} />
        </g>
      );
    default:
      return (
        <g>
          <path d="M18 32 L2 20 Q6 32 2 44 Z" fill={p.shade} />
          <ellipse cx={50} cy={34} rx={32} ry={19} fill={p.shade} />
          <ellipse cx={49} cy={33} rx={31} ry={18} fill={p.body} />
          <path d="M34 14 Q40 2 48 14 Z" fill={p.shade} />
          <path d="M52 14 Q58 4 66 16 Z" fill={p.shade} />
          <path d="M30 40 Q50 52 72 40 Q50 46 30 40 Z" fill={p.accent} opacity={0.8} />
          <Eye x={70} y={28} r={4} />
        </g>
      );
  }
}

export interface FishProps {
  species: Species;
  variant?: number;
  size?: number;
  className?: string;
  title?: string;
  /** Silhouette used for undiscovered fish in the aquarium. */
  hidden?: boolean;
}

export const Fish = memo(function Fish({
  species,
  variant = 0,
  size = 80,
  className,
  title,
  hidden,
}: FishProps) {
  const p = hidden
    ? { body: '#9DB6CC', accent: '#9DB6CC', shade: '#8AA5BC' }
    : FISH_PALETTES[variant % FISH_PALETTES.length];
  return (
    <svg
      viewBox="-8 -14 112 96"
      width={size}
      height={(size * 96) / 112}
      className={className}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {p.glow && !hidden && <ellipse cx={50} cy={32} rx={54} ry={38} fill={p.glow} opacity={0.28} />}
      <Shape species={species} p={p} />
    </svg>
  );
});
