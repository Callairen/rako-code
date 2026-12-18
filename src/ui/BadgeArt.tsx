import type { BadgeDef } from '../progression/badges';

const G: Record<BadgeDef['icon'], React.ReactNode> = {
  star: <path d="M24 12l3.5 7.500 8 1-6 5.500 1.700 8L24 30l-7.200 4 1.700-8-6-5.500 8-1Z" fill="#fff" />,
  footprint: (
    <g fill="#fff">
      <ellipse cx={20} cy={28} rx={5} ry={7} />
      <ellipse cx={30} cy={22} rx={5} ry={7} />
    </g>
  ),
  bug: (
    <g fill="#fff">
      <ellipse cx={24} cy={27} rx={8} ry={10} />
      <circle cx={24} cy={16} r={5} />
    </g>
  ),
  bubble: (
    <g fill="#fff">
      <circle cx={22} cy={26} r={9} />
      <circle cx={32} cy={16} r={4.5} />
    </g>
  ),
  crown: <path d="M11 17l8 7 5-10 5 10 8-7-3 17H14Z" fill="#fff" />,
  wave: <path d="M9 28c4-8 8-8 12 0s8 8 12 0 4-5 6-3v9H9Z" fill="#fff" />,
  fish: <path d="M10 24c6-8 14-8 20 0-6 8-14 8-20 0Zm20 0l8-7v14Z" fill="#fff" />,
  shell: <path d="M12 32c-2-10 5-18 12-18s14 8 12 18c-3 4-8 5-12 5s-9-1-12-5Z" fill="#fff" />,
  flag: <path d="M16 12h4v26h-4Zm4 2h14l-4 6 4 6H20Z" fill="#fff" />,
  trophy: <path d="M16 12h16v10c0 5-4 8-8 8s-8-3-8-8Zm6 18h4v5h5v3H17v-3h5Z" fill="#fff" />,
  target: (
    <g fill="#fff">
      <circle cx={24} cy={24} r={12} />
      <circle cx={24} cy={24} r={8} fill="#8A5300" opacity={0.5} />
      <circle cx={24} cy={24} r={4} />
    </g>
  ),
  compass: <path d="M24 10l6 14-6 14-6-14Z" fill="#fff" />,
};
const BG: Record<BadgeDef['icon'], string> = {
  star: '#E6A800',
  footprint: '#2EA8F0',
  bug: '#43D3A6',
  bubble: '#7B4FC4',
  crown: '#E6942A',
  wave: '#1A8BD6',
  fish: '#FF8A7A',
  shell: '#E87B9B',
  flag: '#0B7D63',
  trophy: '#E6942A',
  target: '#B8432F',
  compass: '#145FA8',
};

/** Filled rosette badge; greyed out when not yet earned. */
export function BadgeArt({
  icon,
  earned,
  size = 72,
}: {
  icon: BadgeDef['icon'];
  earned: boolean;
  size?: number;
}) {
  const c = earned ? BG[icon] : '#C9D6E4';
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      opacity={earned ? 1 : 0.8}
    >
      {Array.from({ length: 12 }, (_, i) => (
        <circle
          key={i}
          cx={24 + Math.cos((i * Math.PI) / 6) * 19}
          cy={24 + Math.sin((i * Math.PI) / 6) * 19}
          r={5.5}
          fill={c}
        />
      ))}
      <circle cx={24} cy={24} r={20} fill={c} />
      <circle cx={24} cy={24} r={16.5} fill="#fff" opacity={0.18} />
      {earned ? G[icon] : <rect x={19} y={22} width={10} height={9} rx={2.5} fill="#fff" />}
    </svg>
  );
}
