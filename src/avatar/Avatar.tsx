import { memo, useId } from 'react';
import type { AvatarConfig } from '../progression';
import { BG_COLORS, COLOR_PALETTES } from './catalog';

const INK = '#1D2B3F';

type Pal = (typeof COLOR_PALETTES)[number];

function Head({ base, p }: { base: AvatarConfig['base']; p: Pal }) {
  switch (base) {
    case 'seal':
      return (
        <g>
          <ellipse cx={60} cy={100} rx={36} ry={26} fill={p.shade} />
          <ellipse cx={60} cy={98} rx={34} ry={25} fill={p.main} />
          <circle cx={60} cy={62} r={31} fill={p.shade} />
          <circle cx={59} cy={60} r={30} fill={p.main} />
          <ellipse cx={60} cy={72} rx={17} ry={12} fill={p.light} />
          <ellipse cx={60} cy={65} rx={5.5} ry={3.6} fill={INK} />
          {[48, 52, 68, 72].map((x, i) => (
            <circle key={x} cx={x} cy={72 + (i % 2) * 3} r={1.2} fill={p.shade} />
          ))}
        </g>
      );
    case 'penguin':
      return (
        <g>
          <ellipse cx={60} cy={100} rx={36} ry={27} fill="#33465E" />
          <ellipse cx={60} cy={104} rx={22} ry={20} fill="#F7FBFF" />
          <circle cx={60} cy={62} r={31} fill="#33465E" />
          <circle cx={59} cy={60} r={30} fill={p.main} opacity={0.96} />
          <path
            d="M60 46c-18 0-28 12-26 24 2 8 10 10 14 6 3-3 9-3 12 0 4 4 12 2 14-6 2-12-8-24-14-24Z"
            fill="#fff"
            opacity={0}
          />
          <ellipse cx={60} cy={69} rx={24} ry={19} fill="#F7FBFF" />
          <path d="M53 66h14l-7 9Z" fill="#FFB347" />
        </g>
      );
    case 'cat':
      return (
        <g>
          <ellipse cx={60} cy={100} rx={36} ry={26} fill={p.shade} />
          <ellipse cx={60} cy={98} rx={34} ry={25} fill={p.main} />
          <path d="M30 44 L36 18 L52 34 Z" fill={p.shade} />
          <path d="M90 44 L84 18 L68 34 Z" fill={p.shade} />
          <path d="M35 40 L38 26 L47 35 Z" fill="#FFC9D3" />
          <path d="M85 40 L82 26 L73 35 Z" fill="#FFC9D3" />
          <circle cx={60} cy={62} r={31} fill={p.shade} />
          <circle cx={59} cy={60} r={30} fill={p.main} />
          <path d="M56 32h8l-1 10h-6Z" fill={p.shade} />
          <ellipse cx={60} cy={72} rx={15} ry={11} fill={p.light} />
          <path d="M55 65h10l-5 6Z" fill="#E8758A" />
          <path d="M92 96c10-2 16 6 12 14-6-3-12-4-16-6Z" fill={p.main} />
        </g>
      );
    default:
      return (
        <g>
          <ellipse cx={60} cy={100} rx={36} ry={26} fill={p.shade} />
          <ellipse cx={60} cy={98} rx={34} ry={25} fill={p.main} />
          <ellipse cx={60} cy={104} rx={20} ry={17} fill={p.light} />
          <circle cx={34} cy={40} r={9} fill={p.shade} />
          <circle cx={86} cy={40} r={9} fill={p.shade} />
          <circle cx={60} cy={62} r={31} fill={p.shade} />
          <circle cx={59} cy={60} r={30} fill={p.main} />
          <ellipse cx={60} cy={72} rx={18} ry={13} fill={p.light} />
          <ellipse cx={60} cy={65} rx={6} ry={4} fill={INK} />
          {[45, 50, 70, 75].map((x, i) => (
            <circle key={x} cx={x} cy={71 + (i % 2) * 3} r={1.2} fill={p.shade} />
          ))}
        </g>
      );
  }
}

function Face({ face, base }: { face: number; base: AvatarConfig['base'] }) {
  const eyeY = base === 'penguin' ? 58 : 58;
  const blush = (
    <>
      <ellipse cx={42} cy={70} rx={6} ry={3.6} fill="#FFB8C6" opacity={0.85} />
      <ellipse cx={78} cy={70} rx={6} ry={3.6} fill="#FFB8C6" opacity={0.85} />
    </>
  );
  const dot = (x: number) => (
    <g>
      <ellipse cx={x} cy={eyeY} rx={4.4} ry={5.6} fill={INK} />
      <circle cx={x - 1.4} cy={eyeY - 2} r={1.6} fill="#fff" />
    </g>
  );
  const closed = (x: number) => (
    <path
      d={`M${x - 5} ${eyeY + 1} Q${x} ${eyeY - 7} ${x + 5} ${eyeY + 1} Q${x} ${eyeY - 2} ${x - 5} ${eyeY + 1} Z`}
      fill={INK}
    />
  );
  const mouthY = base === 'penguin' ? 80 : 77;
  return (
    <g>
      {blush}
      {face === 2 ? (
        <>
          {dot(46)}
          {closed(74)}
        </>
      ) : face === 3 ? (
        <>
          {closed(46)}
          {closed(74)}
        </>
      ) : (
        <>
          {dot(46)}
          {dot(74)}
        </>
      )}
      {face === 1 ? (
        <path d={`M53 ${mouthY - 2} Q60 ${mouthY + 12} 67 ${mouthY - 2} Z`} fill="#E4607D" />
      ) : (
        <path
          d={`M53 ${mouthY - 1} Q60 ${mouthY + 7} 67 ${mouthY - 1} Q60 ${mouthY + 2} 53 ${mouthY - 1} Z`}
          fill={INK}
        />
      )}
    </g>
  );
}

function Hat({ id }: { id: string }) {
  switch (id) {
    case 'hat-cap':
      return (
        <g>
          <path d="M32 40 Q34 14 60 14 Q86 14 88 40 Z" fill="#2EA8F0" />
          <path d="M30 42 Q60 34 100 44 Q84 50 30 46 Z" fill="#1A8BD6" />
          <circle cx={60} cy={12} r={5} fill="#FFD45E" />
        </g>
      );
    case 'hat-beanie':
      return (
        <g>
          <path d="M31 42 Q32 12 60 12 Q88 12 89 42 Z" fill="#FF8A7A" />
          <rect x={30} y={36} width={60} height={9} rx={4.5} fill="#E36F60" />
          <path d="M42 14l6 24h-9Zm18-2l4 26h-8Zm18 2l-2 24h-9Z" fill="#FFE9D6" opacity={0.85} />
          <circle cx={60} cy={10} r={6} fill="#FFE9D6" />
        </g>
      );
    case 'hat-flower':
      return (
        <g transform="translate(70 26)">
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx={0} cy={-9} rx={6.5} ry={9} fill="#FF8AB0" transform={`rotate(${a})`} />
          ))}
          <circle r={5.5} fill="#FFD45E" />
        </g>
      );
    case 'hat-shell':
      return (
        <g transform="translate(60 22)">
          <path d="M-18 8 Q-20 -14 0 -16 Q20 -14 18 8 Q0 18 -18 8 Z" fill="#F3C9A6" />
          <path d="M-15 7 Q-16 -10 0 -12 Q16 -10 15 7 Q0 14 -15 7 Z" fill="#FFE9D6" />
          {[-9, -3, 3, 9].map((x) => (
            <path key={x} d={`M${x} 9 L0 -10 L${x + 2.5} 9 Z`} fill="#F3C9A6" opacity={0.6} />
          ))}
        </g>
      );
    case 'hat-captain':
      return (
        <g>
          <path d="M30 40 Q32 12 60 12 Q88 12 90 40 Z" fill="#fff" />
          <rect x={28} y={34} width={64} height={11} rx={5} fill="#145FA8" />
          <circle cx={60} cy={26} r={6.5} fill="#FFD45E" />
          <path d="M57 22h6v8h-6Z" fill="#E6B93E" />
        </g>
      );
    case 'hat-crown':
      return (
        <g>
          <path d="M34 40l4-24 12 12 10-18 10 18 12-12 4 24Z" fill="#FFD45E" />
          <rect x={34} y={36} width={52} height={7} rx={3.5} fill="#E6B93E" />
          <circle cx={60} cy={22} r={3.5} fill="#FF6B8B" />
        </g>
      );
    default:
      return null;
  }
}

function Goggles({ id }: { id: string }) {
  switch (id) {
    case 'goggles-round':
      return (
        <g>
          <rect x={22} y={52} width={76} height={5} rx={2.5} fill="#145FA8" />
          <circle cx={46} cy={58} r={14} fill="#145FA8" />
          <circle cx={74} cy={58} r={14} fill="#145FA8" />
          <circle cx={46} cy={58} r={11} fill="#BDE7FF" opacity={0.92} />
          <circle cx={74} cy={58} r={11} fill="#BDE7FF" opacity={0.92} />
          <circle cx={42} cy={54} r={3} fill="#fff" />
          <circle cx={70} cy={54} r={3} fill="#fff" />
        </g>
      );
    case 'goggles-star':
      return (
        <g>
          {[46, 74].map((x) => (
            <path key={x} d={`M${x} 44l4 9 10 1-8 7 3 10-9-6-9 6 3-10-8-7 10-1Z`} fill="#FFD45E" />
          ))}
          <rect x={56} y={56} width={8} height={4} rx={2} fill="#E6B93E" />
        </g>
      );
    case 'goggles-shades':
      return (
        <g>
          <rect x={30} y={50} width={26} height={16} rx={8} fill="#12324F" />
          <rect x={64} y={50} width={26} height={16} rx={8} fill="#12324F" />
          <rect x={54} y={55} width={12} height={4} rx={2} fill="#12324F" />
          <rect x={34} y={53} width={9} height={3} rx={1.5} fill="#4A6480" />
          <rect x={68} y={53} width={9} height={3} rx={1.5} fill="#4A6480" />
        </g>
      );
    case 'goggles-heart':
      return (
        <g>
          {[46, 74].map((x) => (
            <path
              key={x}
              d={`M${x} 68C${x - 18} 56 ${x - 12} 44 ${x} 52 ${x + 12} 44 ${x + 18} 56 ${x} 68Z`}
              fill="#FF6B8B"
            />
          ))}
          <rect x={56} y={56} width={8} height={4} rx={2} fill="#E04E70" />
        </g>
      );
    default:
      return null;
  }
}

function Accessory({ id }: { id: string }) {
  switch (id) {
    case 'acc-scarf':
      return (
        <g>
          <path d="M30 88 Q60 104 90 88 L92 98 Q60 114 28 98 Z" fill="#FF8A7A" />
          <rect x={72} y={94} width={13} height={22} rx={5} fill="#E36F60" />
          <rect x={36} y={92} width={6} height={9} rx={3} fill="#FFE9D6" opacity={0.7} />
          <rect x={52} y={96} width={6} height={9} rx={3} fill="#FFE9D6" opacity={0.7} />
        </g>
      );
    case 'acc-bow':
      return (
        <g transform="translate(60 94)">
          <path d="M0 0L-20 -11V11Z" fill="#FF6B8B" />
          <path d="M0 0L20 -11V11Z" fill="#FF6B8B" />
          <circle r={5.5} fill="#E04E70" />
        </g>
      );
    case 'acc-pearls':
      return (
        <g>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => {
            const a = Math.PI * (0.18 + i * 0.105);
            return (
              <circle
                key={i}
                cx={60 + Math.cos(a) * 28 * -1 + 0}
                cy={86 + Math.sin(a) * 15}
                r={4}
                fill="#FFF4EC"
              />
            );
          })}
        </g>
      );
    case 'acc-medal':
      return (
        <g>
          <path d="M50 86l6 12h8l6-12-6-3-4 8-4-8Z" fill="#2EA8F0" />
          <circle cx={60} cy={106} r={9} fill="#FFD45E" />
          <circle cx={60} cy={106} r={5.5} fill="#FFB84D" />
        </g>
      );
    case 'acc-leaf':
      return (
        <g>
          <path d="M34 92C46 84 74 84 86 92 74 106 46 106 34 92Z" fill="#43D3A6" />
          <path d="M46 94C52 90 68 90 74 94 68 100 52 100 46 94Z" fill="#2DB48A" />
        </g>
      );
    default:
      return null;
  }
}

export interface AvatarProps {
  config: AvatarConfig;
  size?: number;
  /** Draw without the coloured backdrop (e.g. on a map). */
  bare?: boolean;
  round?: boolean;
  className?: string;
  title?: string;
}

export const Avatar = memo(function Avatar({
  config,
  size = 96,
  bare = false,
  round = true,
  className,
  title,
}: AvatarProps) {
  const uid = useId().replace(/:/g, '');
  const pal = COLOR_PALETTES[config.color % COLOR_PALETTES.length];
  const bg = BG_COLORS[config.bg % BG_COLORS.length];
  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      className={className}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <defs>
        <clipPath id={`c${uid}`}>
          {round ? <circle cx={60} cy={60} r={60} /> : <rect width={120} height={120} rx={26} />}
        </clipPath>
      </defs>
      <g clipPath={bare ? undefined : `url(#c${uid})`}>
        {!bare && (
          <>
            <rect width={120} height={120} fill={bg} />
            <circle cx={22} cy={26} r={9} fill="#fff" opacity={0.55} />
            <circle cx={100} cy={40} r={6} fill="#fff" opacity={0.5} />
            <circle cx={92} cy={16} r={4} fill="#fff" opacity={0.45} />
          </>
        )}
        <Head base={config.base} p={pal} />
        <Face face={config.face} base={config.base} />
        {config.accessory && <Accessory id={config.accessory} />}
        {config.goggles && <Goggles id={config.goggles} />}
        {config.hat && <Hat id={config.hat} />}
      </g>
    </svg>
  );
});
