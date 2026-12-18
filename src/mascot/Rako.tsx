import { memo, useId } from 'react';
import { RAKO as C } from './palette';

export type Pose =
  'idle' | 'wave' | 'point' | 'think' | 'cheer' | 'encourage' | 'sleep' | 'swim' | 'celebrate' | 'peek';
export type Expression = 'happy' | 'excited' | 'curious' | 'focused' | 'sheepish' | 'proud';

export const POSES: Pose[] = [
  'idle',
  'wave',
  'point',
  'think',
  'cheer',
  'encourage',
  'sleep',
  'swim',
  'celebrate',
  'peek',
];
export const EXPRESSIONS: Expression[] = ['happy', 'excited', 'curious', 'focused', 'sheepish', 'proud'];

interface PoseSpec {
  armL: number;
  armR: number;
  jump?: boolean;
  wave?: boolean;
  tilt?: number;
  /** rotate whole body (swim). */
  body?: number;
  default: Expression;
}
const POSE: Record<Pose, PoseSpec> = {
  idle: { armL: 6, armR: -6, default: 'happy' },
  wave: { armL: 6, armR: -132, wave: true, default: 'happy' },
  point: { armL: 6, armR: -92, default: 'curious' },
  think: { armL: 6, armR: 118, default: 'focused' },
  cheer: { armL: 142, armR: -142, jump: true, default: 'excited' },
  encourage: { armL: 6, armR: -140, default: 'proud' },
  sleep: { armL: 8, armR: -8, tilt: -7, default: 'happy' },
  swim: { armL: 62, armR: -112, body: 70, default: 'excited' },
  celebrate: { armL: 146, armR: -146, jump: true, default: 'proud' },
  peek: { armL: 8, armR: -8, default: 'curious' },
};

export interface RakoProps {
  pose?: Pose;
  expression?: Expression;
  /** Rendered width in px (height follows the 240x260 viewBox). */
  size?: number;
  /** Where Rako looks, each axis -1..1. */
  lookAt?: { x: number; y: number };
  animated?: boolean;
  className?: string;
  title?: string;
}

function Eyes({
  expr,
  sleeping,
  look,
}: {
  expr: Expression;
  sleeping: boolean;
  look: { x: number; y: number };
}) {
  const dx = look.x * 4;
  const dy = look.y * 3;
  const eyes: [number, number][] = [
    [88, 100],
    [152, 100],
  ];
  if (sleeping) {
    return (
      <g>
        {eyes.map(([x, y]) => (
          <path
            key={x}
            d={`M${x - 11} ${y - 2} Q${x} ${y + 11} ${x + 11} ${y - 2} Q${x} ${y + 3} ${x - 11} ${y - 2} Z`}
            fill={C.eye}
          />
        ))}
      </g>
    );
  }
  if (expr === 'proud') {
    return (
      <g>
        {eyes.map(([x, y]) => (
          <path
            key={x}
            d={`M${x - 11} ${y + 4} Q${x} ${y - 14} ${x + 11} ${y + 4} Q${x} ${y - 5} ${x - 11} ${y + 4} Z`}
            fill={C.eye}
          />
        ))}
      </g>
    );
  }
  const rx = expr === 'excited' ? 10.8 : expr === 'focused' ? 9.5 : expr === 'sheepish' ? 8.6 : 9.5;
  const ry = expr === 'excited' ? 14 : expr === 'focused' ? 8.4 : expr === 'sheepish' ? 10.5 : 12.5;
  return (
    <g className="rk-blink">
      {eyes.map(([x, y], i) => (
        <g key={x} transform={`translate(${dx} ${dy})`}>
          <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={C.eye} />
          <circle cx={x - 3.5} cy={y - ry * 0.38} r={expr === 'excited' ? 4.4 : 3.6} fill="#fff" />
          <circle cx={x + 3.2} cy={y + ry * 0.35} r={2} fill="#fff" />
          {expr === 'excited' && <circle cx={x + (i ? -4 : 4)} cy={y - 1} r={1.4} fill="#fff" />}
        </g>
      ))}
    </g>
  );
}

function Mouth({ expr, sleeping }: { expr: Expression; sleeping: boolean }) {
  if (sleeping) return <ellipse cx={120} cy={137} rx={5} ry={3.4} fill={C.nose} />;
  switch (expr) {
    case 'excited':
      return (
        <g>
          <path d="M104 132 Q120 162 136 132 Z" fill={C.mouth} />
          <path d="M111 145 Q120 153 129 145 Q120 140 111 145 Z" fill={C.tongue} />
        </g>
      );
    case 'proud':
      return <path d="M106 133 Q120 154 134 133 Q120 139 106 133 Z" fill={C.nose} />;
    case 'curious':
      return <ellipse cx={120} cy={138} rx={5} ry={6} fill={C.nose} />;
    case 'focused':
      return <rect x={111} y={134} width={18} height={4.6} rx={2.3} fill={C.nose} />;
    case 'sheepish':
      return (
        <path
          d="M105 136 Q112 130 120 136 Q128 142 135 134 Q128 148 120 141 Q112 134 105 136 Z"
          fill={C.nose}
        />
      );
    default:
      return (
        <path
          d="M107 132 Q113 144 120 134 Q127 144 133 132 Q127 150 120 142 Q113 150 107 132 Z"
          fill={C.nose}
        />
      );
  }
}

function Arm({ x, y, angle, animClass }: { x: number; y: number; angle: number; animClass?: string }) {
  return (
    <g className={animClass} transform={`translate(${x} ${y})`}>
      <g transform={`rotate(${angle})`}>
        <rect x={-12} y={-6} width={24} height={64} rx={12} fill={C.armRim} />
        <rect x={-11} y={-6} width={20} height={62} rx={10} fill={C.white} />
        <ellipse cx={0} cy={56} rx={12.5} ry={11.5} fill={C.armRim} />
        <ellipse cx={-1} cy={54.5} rx={11.2} ry={10.4} fill={C.white} />
        <ellipse cx={-1} cy={57} rx={5.2} ry={4} fill={C.earInner} />
        <circle cx={-6} cy={50} r={2.2} fill={C.earInner} />
        <circle cx={3.6} cy={50} r={2.2} fill={C.earInner} />
      </g>
    </g>
  );
}

export const Rako = memo(function Rako({
  pose = 'idle',
  expression,
  size = 200,
  lookAt = { x: 0, y: 0 },
  animated = true,
  className = '',
  title,
}: RakoProps) {
  const uid = useId().replace(/:/g, '');
  const spec = POSE[pose];
  const expr = expression ?? spec.default;
  const sleeping = pose === 'sleep';
  const peek = pose === 'peek';
  const swim = pose === 'swim';
  const bodyRot = spec.body ?? 0;
  const look = swim && lookAt.x === 0 && lookAt.y === 0 ? { x: 0.9, y: -0.2 } : lookAt;
  const tail = `tail-${uid}`;
  const clipBottom = `peek-${uid}`;
  const headTilt = spec.tilt ?? 0;

  return (
    <svg
      viewBox="0 0 240 260"
      width={size}
      height={(size * 260) / 240}
      className={`${animated ? 'rako-anim' : ''} ${className}`}
      role="img"
      aria-label={title ?? 'Rako'}
      focusable="false"
      data-rako-pose={pose}
      data-rako-expression={expr}
    >
      <defs>
        <clipPath id={tail}>
          <path d="M146 218 C200 236 242 176 224 122 C214 92 172 98 184 132 C190 156 170 186 142 186 Z" />
        </clipPath>
        <clipPath id={clipBottom}>
          <rect x={0} y={0} width={240} height={236} />
        </clipPath>
      </defs>

      {!swim && <ellipse cx={120} cy={246} rx={72} ry={10} fill={C.ground} />}

      <g clipPath={peek ? `url(#${clipBottom})` : undefined}>
        <g transform={peek ? 'translate(0 98)' : undefined}>
          <g className={spec.jump ? 'rk-jump' : swim ? 'rk-float' : undefined}>
            <g>
              <g transform={bodyRot ? `rotate(${bodyRot} 120 150)` : undefined}>
                {/* tail with four rings */}
                <g className="rk-tail">
                  <path
                    d="M146 218 C200 236 242 176 224 122 C214 92 172 98 184 132 C190 156 170 186 142 186 Z"
                    fill={C.shade}
                  />
                  <g clipPath={`url(#${tail})`}>
                    <path
                      d="M146 180 C176 180 194 158 188 134 C186 120 196 112 206 114 L226 214 L146 222 Z"
                      fill={C.white}
                      opacity={0.0}
                    />
                    <path
                      d="M148 212 C198 228 236 174 218 124 C210 100 178 106 188 134 C193 158 174 182 148 184 Z"
                      fill={C.white}
                    />
                    <rect
                      x={164}
                      y={170}
                      width={14}
                      height={60}
                      rx={4}
                      fill={C.ring}
                      transform="rotate(10 170 200)"
                    />
                    <rect
                      x={190}
                      y={160}
                      width={14}
                      height={62}
                      rx={4}
                      fill={C.ring}
                      transform="rotate(-24 197 190)"
                    />
                    <rect
                      x={196}
                      y={138}
                      width={46}
                      height={13}
                      rx={4}
                      fill={C.ring}
                      transform="rotate(14 210 144)"
                    />
                    <rect
                      x={186}
                      y={116}
                      width={46}
                      height={12}
                      rx={4}
                      fill={C.ring}
                      transform="rotate(-6 205 122)"
                    />
                  </g>
                </g>

                {/* feet */}
                <g className={swim ? 'rk-kick' : undefined}>
                  <ellipse cx={92} cy={236} rx={21} ry={11.5} fill={C.shade} />
                  <ellipse cx={91} cy={234} rx={19.5} ry={10} fill={C.white} />
                  <ellipse cx={149} cy={236} rx={21} ry={11.5} fill={C.shade} />
                  <ellipse cx={148} cy={234} rx={19.5} ry={10} fill={C.white} />
                </g>

                {/* body */}
                <g className="rk-breathe">
                  <ellipse cx={120} cy={190} rx={45} ry={49} fill={C.shade} />
                  <ellipse cx={116} cy={187} rx={42} ry={46} fill={C.white} />
                  <ellipse cx={112} cy={196} rx={26} ry={31} fill={C.light} />
                </g>

                {/* head */}
              </g>

              <g transform={headTilt ? `rotate(${headTilt} 120 150)` : undefined}>
                {/* ears */}
                <circle cx={74} cy={52} r={27} fill={C.shade} />
                <circle cx={72} cy={50} r={26} fill={C.white} />
                <circle cx={72} cy={53} r={15} fill={C.earInnerShade} />
                <circle cx={71} cy={51} r={13.5} fill={C.earInner} />
                <circle cx={168} cy={52} r={27} fill={C.shade} />
                <circle cx={166} cy={50} r={26} fill={C.white} />
                <circle cx={166} cy={53} r={15} fill={C.earInnerShade} />
                <circle cx={165} cy={51} r={13.5} fill={C.earInner} />
                {/* head with cheek tufts: shade first, white offset on top = lineless shading */}
                <circle cx={50} cy={116} r={19} fill={C.shade} />
                <circle cx={190} cy={116} r={19} fill={C.shade} />
                <ellipse cx={122} cy={102} rx={76} ry={60} fill={C.shade} />
                <circle cx={49} cy={114} r={18} fill={C.white} />
                <circle cx={187} cy={113} r={18} fill={C.white} />
                <ellipse cx={118} cy={98} rx={74} ry={58} fill={C.white} />
                <ellipse cx={92} cy={62} rx={28} ry={12} fill={C.light} />
                {/* forehead stripe + bandit mask */}
                <path d="M120 44 C128 56 128 76 120 90 C112 76 112 56 120 44 Z" fill={C.shade} />
                <path
                  d="M50 110 C48 84 80 74 104 90 C114 95 126 95 136 90 C160 74 192 84 190 110 C188 128 160 130 142 116 C130 107 110 107 98 116 C80 130 52 128 50 110 Z"
                  fill={C.mask}
                />
                <ellipse cx={120} cy={127} rx={31} ry={23} fill={C.shade} />
                <ellipse cx={120} cy={124} rx={29} ry={21.5} fill={C.light} />
                <ellipse cx={61} cy={124} rx={11.5} ry={7.2} fill={C.blush} opacity={0.92} />
                <ellipse cx={179} cy={124} rx={11.5} ry={7.2} fill={C.blush} opacity={0.92} />
                <g transform={`translate(${look.x * 2} ${look.y * 1.5})`}>
                  <Eyes expr={expr} sleeping={sleeping} look={look} />
                  <path d="M107 114 Q120 107 133 114 Q131 126 120 130 Q109 126 107 114 Z" fill={C.nose} />
                  <ellipse cx={115} cy={113.5} rx={4.2} ry={2} fill={C.noseShine} />
                  <Mouth expr={expr} sleeping={sleeping} />
                </g>
                {expr === 'sheepish' && (
                  <path d="M176 60 C186 76 190 84 182 90 C174 96 166 86 170 76 Z" fill={C.sweat} />
                )}
              </g>

              {!peek && (
                <>
                  <Arm x={72} y={166} angle={spec.armL} />
                  <Arm x={168} y={166} angle={spec.armR} animClass={spec.wave ? 'rk-wave' : undefined} />
                </>
              )}
              {/* peeking paws sit on the ledge */}
              {peek && (
                <g>
                  <ellipse cx={72} cy={152} rx={20} ry={14} fill={C.shade} />
                  <ellipse cx={71} cy={150} rx={18.5} ry={12.5} fill={C.white} />
                  <ellipse cx={168} cy={152} rx={20} ry={14} fill={C.shade} />
                  <ellipse cx={167} cy={150} rx={18.5} ry={12.5} fill={C.white} />
                </g>
              )}
            </g>

            {/* props around the pose (all filled shapes) */}
            {pose === 'think' && (
              <g>
                <circle cx={196} cy={50} r={5} fill={C.ground} />
                <circle cx={210} cy={34} r={8} fill={C.ground} />
                <circle cx={226} cy={14} r={11} fill={C.ground} />
              </g>
            )}
            {pose === 'sleep' && (
              <g fill="#145FA8" fontFamily="Fredoka, sans-serif" fontWeight={700}>
                <text x={188} y={40} fontSize={26}>
                  Z
                </text>
                <text x={206} y={20} fontSize={19}>
                  z
                </text>
              </g>
            )}
            {(pose === 'cheer' || pose === 'celebrate') && <Confetti pose={pose} />}
            {pose === 'encourage' && (
              <g>
                <Spark x={206} y={64} s={9} color="#FFD45E" />
                <Spark x={30} y={70} s={6} color="#FF8A7A" />
              </g>
            )}
            {swim && (
              <g fill="#BDE7FF">
                <circle cx={36} cy={170} r={7} />
                <circle cx={20} cy={150} r={4.5} />
                <circle cx={44} cy={142} r={3.5} />
              </g>
            )}
          </g>
        </g>
      </g>
    </svg>
  );
});

function Spark({ x, y, s, color }: { x: number; y: number; s: number; color: string }) {
  return (
    <path
      className="rk-twinkle"
      d={`M${x} ${y - s} Q${x + s * 0.25} ${y - s * 0.25} ${x + s} ${y} Q${x + s * 0.25} ${y + s * 0.25} ${x} ${y + s} Q${x - s * 0.25} ${y + s * 0.25} ${x - s} ${y} Q${x - s * 0.25} ${y - s * 0.25} ${x} ${y - s} Z`}
      fill={color}
    />
  );
}

function Confetti({ pose }: { pose: Pose }) {
  const big = pose === 'celebrate';
  return (
    <g>
      <Spark x={30} y={40} s={big ? 11 : 8} color="#FFD45E" />
      <Spark x={214} y={34} s={big ? 12 : 8} color="#FF8A7A" />
      <Spark x={22} y={122} s={6} color="#43D3A6" />
      <Spark x={222} y={120} s={7} color="#FF6B8B" />
      {big && (
        <g>
          <rect x={52} y={10} width={9} height={14} rx={3} fill="#43D3A6" transform="rotate(25 56 17)" />
          <rect x={176} y={8} width={9} height={14} rx={3} fill="#2EA8F0" transform="rotate(-20 180 15)" />
          <circle cx={120} cy={8} r={5} fill="#FF6B8B" />
        </g>
      )}
    </g>
  );
}
