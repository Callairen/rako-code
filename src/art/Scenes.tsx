import { memo, useId, type ReactNode } from 'react';

/** Lineless world backdrops. Each is built from filled shapes only. */
export interface SceneTheme {
  top: string;
  bottom: string;
  sand: string;
  sand2: string;
  accent: string;
  accent2: string;
  /** Text colour that reads well on `top`. */
  ink: string;
  dark: boolean;
}
export const SCENE_THEMES: SceneTheme[] = [
  {
    top: '#D9F2FF',
    bottom: '#8ED6FB',
    sand: '#FFE9D6',
    sand2: '#F6D3B3',
    accent: '#FFD45E',
    accent2: '#FF8A7A',
    ink: '#12324F',
    dark: false,
  },
  {
    top: '#BDE7FF',
    bottom: '#5BB8F5',
    sand: '#FFE0C8',
    sand2: '#F2C3A0',
    accent: '#FF8A7A',
    accent2: '#FF6B8B',
    ink: '#12324F',
    dark: false,
  },
  {
    top: '#A6E3D8',
    bottom: '#2FA58D',
    sand: '#D7EBC9',
    sand2: '#B7D5A6',
    accent: '#43D3A6',
    accent2: '#2E8F6D',
    ink: '#0B3A33',
    dark: false,
  },
  {
    top: '#CFE0FF',
    bottom: '#8B9BFF',
    sand: '#E9E2FF',
    sand2: '#CFC4F5',
    accent: '#FF8AC0',
    accent2: '#FFD45E',
    ink: '#1B2A66',
    dark: false,
  },
  {
    top: '#2D78C4',
    bottom: '#14467F',
    sand: '#5E7FB0',
    sand2: '#4A689A',
    accent: '#8ED6FB',
    accent2: '#FF8A7A',
    ink: '#FFFFFF',
    dark: true,
  },
  {
    top: '#17386E',
    bottom: '#0A1E43',
    sand: '#2B4373',
    sand2: '#213762',
    accent: '#FFD45E',
    accent2: '#43D3A6',
    ink: '#FFFFFF',
    dark: true,
  },
];

const Coral = ({ x, y, s = 1, c }: { x: number; y: number; s?: number; c: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-6} y={-60} width={12} height={62} rx={6} fill={c} />
    <rect x={-30} y={-46} width={11} height={44} rx={5.5} fill={c} transform="rotate(-28 -24 -2)" />
    <rect x={19} y={-50} width={11} height={50} rx={5.5} fill={c} transform="rotate(26 24 -2)" />
    <circle cx={0} cy={-62} r={9} fill={c} />
  </g>
);
const Kelp = ({ x, h, c, d = 0 }: { x: number; h: number; c: string; d?: number }) => (
  <path
    d={`M${x} 300 C${x - 18} ${300 - h * 0.3} ${x + 18} ${300 - h * 0.6} ${x} ${300 - h} C${x + 8} ${300 - h * 0.6} ${x + 30} ${300 - h * 0.3} ${x + 12} 300 Z`}
    fill={c}
    style={{ transformOrigin: `${x}px 300px`, animation: `rk-tail ${3 + d}s ease-in-out infinite` }}
  />
);
const Bub = ({ x, y, r, c, o = 0.5 }: { x: number; y: number; r: number; c: string; o?: number }) => (
  <g opacity={o}>
    <circle cx={x} cy={y} r={r} fill={c} />
    <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.28} fill="#fff" />
  </g>
);
const Jelly = ({ x, y, s, c }: { x: number; y: number; s: number; c: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} className="rk-float-slow">
    <path d="M-26 0 Q-26 -34 0 -34 Q26 -34 26 0 Z" fill={c} />
    {[-16, -6, 6, 16].map((dx) => (
      <rect
        key={dx}
        x={dx - 2.5}
        y={0}
        width={5}
        height={26 + Math.abs(dx)}
        rx={2.5}
        fill={c}
        opacity={0.8}
      />
    ))}
  </g>
);
const Orb = ({ x, y, r, c }: { x: number; y: number; r: number; c: string }) => (
  <g>
    <circle cx={x} cy={y} r={r * 2.4} fill={c} opacity={0.14} />
    <circle cx={x} cy={y} r={r * 1.6} fill={c} opacity={0.22} />
    <circle cx={x} cy={y} r={r} fill={c} />
  </g>
);

function Decor({ world, t }: { world: number; t: SceneTheme }): ReactNode {
  switch (world) {
    case 1:
      return (
        <g>
          <path d="M0 250 Q200 214 420 244 T800 236 V300 H0 Z" fill={t.sand} />
          <path d="M0 274 Q220 250 460 272 T800 266 V300 H0 Z" fill={t.sand2} />
          <circle cx={90} cy={234} r={10} fill={t.accent2} />
          <path d="M600 244 l14 -30 l14 30 Z" fill={t.accent} />
          <Bub x={150} y={120} r={12} c="#fff" />
          <Bub x={700} y={90} r={9} c="#fff" />
          <ellipse cx={400} cy={252} rx={46} ry={8} fill="#CFE6F7" opacity={0.7} />
        </g>
      );
    case 2:
      return (
        <g>
          <path d="M0 262 Q260 232 520 258 T800 250 V300 H0 Z" fill={t.sand} />
          <Coral x={90} y={262} s={1.2} c={t.accent} />
          <Coral x={230} y={266} s={0.9} c={t.accent2} />
          <Coral x={540} y={262} s={1.3} c={t.accent2} />
          <Coral x={690} y={266} s={1} c={t.accent} />
          <Bub x={380} y={110} r={10} c="#fff" />
          <Bub x={450} y={160} r={7} c="#fff" />
        </g>
      );
    case 3:
      return (
        <g>
          <path d="M0 270 Q260 244 520 266 T800 258 V300 H0 Z" fill={t.sand} />
          {[40, 120, 210, 300, 420, 520, 610, 700, 770].map((x, i) => (
            <Kelp key={x} x={x} h={110 + ((i * 37) % 90)} c={i % 2 ? t.accent : t.accent2} d={i % 3} />
          ))}
        </g>
      );
    case 4:
      return (
        <g>
          <path d="M0 270 Q260 250 520 270 T800 264 V300 H0 Z" fill={t.sand} />
          {[
            [70, 90, 26],
            [160, 200, 16],
            [260, 70, 20],
            [350, 170, 30],
            [470, 90, 18],
            [560, 210, 24],
            [650, 80, 32],
            [740, 180, 15],
          ].map(([x, y, r], i) => (
            <Bub key={i} x={x} y={y} r={r} c={i % 2 ? t.accent : t.accent2} o={0.65} />
          ))}
        </g>
      );
    case 5:
      return (
        <g>
          <path d="M0 266 Q260 238 520 262 T800 254 V300 H0 Z" fill={t.sand} />
          <Jelly x={140} y={110} s={1.1} c={t.accent} />
          <Jelly x={560} y={80} s={0.8} c={t.accent2} />
          <Jelly x={690} y={150} s={1} c={t.accent} />
          <Coral x={330} y={268} s={1} c="#6F93C6" />
          <Coral x={440} y={272} s={0.8} c="#6F93C6" />
        </g>
      );
    default:
      return (
        <g>
          <path d="M0 268 Q260 240 520 264 T800 256 V300 H0 Z" fill={t.sand} />
          <Orb x={120} y={90} r={8} c={t.accent} />
          <Orb x={300} y={150} r={6} c={t.accent2} />
          <Orb x={470} y={70} r={9} c={t.accent} />
          <Orb x={640} y={140} r={7} c={t.accent2} />
          <Orb x={730} y={60} r={5} c={t.accent} />
          <Coral x={210} y={266} s={0.9} c="#34508A" />
          <Coral x={560} y={268} s={1.1} c="#34508A" />
        </g>
      );
  }
}

export const WorldScene = memo(function WorldScene({
  world,
  className = '',
}: {
  world: number;
  className?: string;
}) {
  const id = useId().replace(/:/g, '');
  const t = SCENE_THEMES[world - 1] ?? SCENE_THEMES[0];
  return (
    <svg
      viewBox="0 0 800 300"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={t.top} />
          <stop offset="1" stopColor={t.bottom} />
        </linearGradient>
      </defs>
      <rect width="800" height="300" fill={`url(#g${id})`} />
      <Decor world={world} t={t} />
    </svg>
  );
});

/** Aquarium decorations (purchasable). */
export const DECOR_ITEMS = [
  { id: 'dec-coral', price: 15 },
  { id: 'dec-kelp', price: 15 },
  { id: 'dec-shell', price: 10 },
  { id: 'dec-castle', price: 40 },
  { id: 'dec-chest', price: 35 },
  { id: 'dec-star', price: 20 },
] as const;
export type DecorId = (typeof DECOR_ITEMS)[number]['id'];

export function DecorArt({ id, size = 70 }: { id: string; size?: number }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true" focusable="false">
      {id === 'dec-coral' && (
        <g>
          <rect x={44} y={30} width={12} height={62} rx={6} fill="#FF8A7A" />
          <rect x={20} y={40} width={11} height={44} rx={5.5} fill="#FF6B8B" transform="rotate(-26 26 84)" />
          <rect x={68} y={36} width={11} height={50} rx={5.5} fill="#FF6B8B" transform="rotate(26 74 86)" />
          <circle cx={50} cy={28} r={9} fill="#FF8A7A" />
        </g>
      )}
      {id === 'dec-kelp' && (
        <g>
          <path d="M40 96 C20 70 60 54 40 24 C52 54 76 66 54 96 Z" fill="#43D3A6" />
          <path d="M62 96 C48 78 78 64 66 40 C72 66 90 78 74 96 Z" fill="#2DB48A" />
        </g>
      )}
      {id === 'dec-shell' && (
        <g>
          <path d="M14 70 Q10 30 50 20 Q90 30 86 70 Q50 92 14 70 Z" fill="#F6D3B3" />
          <path d="M16 68 Q14 34 50 24 Q86 34 84 68 Q50 88 16 68 Z" fill="#FFE9D6" />
          {[28, 40, 50, 60, 72].map((x) => (
            <path key={x} d={`M${x} 76 L50 30 L${x + 4} 76 Z`} fill="#F6D3B3" opacity={0.6} />
          ))}
        </g>
      )}
      {id === 'dec-castle' && (
        <g>
          <rect x={16} y={44} width={68} height={48} rx={6} fill="#C9B6F0" />
          <rect x={10} y={30} width={22} height={62} rx={5} fill="#A99BFF" />
          <rect x={68} y={30} width={22} height={62} rx={5} fill="#A99BFF" />
          <path d="M8 30 l12 -16 l12 16 Z" fill="#FF8A7A" />
          <path d="M66 30 l12 -16 l12 16 Z" fill="#FF8A7A" />
          <path d="M40 92 V70 Q50 56 60 70 V92 Z" fill="#5A4BB8" />
        </g>
      )}
      {id === 'dec-chest' && (
        <g>
          <rect x={14} y={46} width={72} height={44} rx={8} fill="#B8742F" />
          <path d="M14 56 Q14 30 50 30 Q86 30 86 56 Z" fill="#D9923F" />
          <rect x={44} y={54} width={12} height={16} rx={4} fill="#FFD45E" />
          <circle cx={50} cy={30} r={6} fill="#FFD45E" />
        </g>
      )}
      {id === 'dec-star' && (
        <path d="M50 10 L61 38 L92 40 L68 59 L76 90 L50 73 L24 90 L32 59 L8 40 L39 38 Z" fill="#FFB05E" />
      )}
    </svg>
  );
}
