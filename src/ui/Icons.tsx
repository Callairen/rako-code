import type { SVGProps } from 'react';

/** Custom filled icons (no strokes). Sized with `size` and coloured by their own palette. */
type P = { size?: number; className?: string; title?: string } & Omit<
  SVGProps<SVGSVGElement>,
  'width' | 'height'
>;
const base = (size: number, title?: string) => ({
  width: size,
  height: size,
  role: title ? ('img' as const) : undefined,
  'aria-label': title,
  'aria-hidden': title ? undefined : (true as const),
  focusable: 'false' as const,
});

export function StarIcon({ size = 24, className, title, filled = true }: P & { filled?: boolean }) {
  return (
    <svg viewBox="0 0 48 48" className={className} {...base(size, title)}>
      <path
        d="M24 3.5c1.2 0 2.2.7 2.7 1.8l4.6 9.3 10.2 1.5c2.5.4 3.5 3.5 1.7 5.3l-7.4 7.2 1.7 10.200c.4 2.500-2.200 4.400-4.400 3.200L24 37.200l-9.100 4.800c-2.200 1.200-4.800-.7-4.400-3.200l1.700-10.200-7.400-7.200c-1.800-1.800-.8-4.900 1.700-5.300l10.200-1.500 4.600-9.300c.5-1.100 1.500-1.800 2.700-1.800Z"
        fill={filled ? '#FFD45E' : '#C9D6E4'}
      />
      <path
        d="M24 9.5l3.600 7.300 8 1.200-5.800 5.600c-4.400-1-9.600-.6-14.600 1.600l-.8-.8 5.600-5.400 3.200-6.500Z"
        fill={filled ? '#FFE79A' : '#DCE6EF'}
      />
    </svg>
  );
}

export function ShellIcon({ size = 24, className, title }: P) {
  return (
    <svg viewBox="0 0 48 48" className={className} {...base(size, title)}>
      <path d="M5 33C2 17 13 6 24 6s22 11 19 27c-4 7-12 10-19 10S9 40 5 33Z" fill="#F3C9A6" />
      <path d="M7 32C5 18 14 8 24 8s19 10 17 24c-3 6-10 9-17 9S10 38 7 32Z" fill="#FFE9D6" />
      {[12, 18, 24, 30, 36].map((x) => (
        <path key={x} d={`M${x} 37 L24 12 L${x + 3} 37 Z`} fill="#F3C9A6" opacity={0.55} />
      ))}
      <ellipse cx={24} cy={41} rx={8} ry={3} fill="#F3C9A6" />
    </svg>
  );
}

export function WaveIcon({ size = 24, className, title, active = true }: P & { active?: boolean }) {
  const a = active ? '#2EA8F0' : '#C9D6E4';
  const b = active ? '#8ED6FB' : '#DCE6EF';
  return (
    <svg viewBox="0 0 48 48" className={className} {...base(size, title)}>
      <path d="M2 26c5-10 11-10 16 0s11 10 16 0 9-8 12-4v18H2Z" fill={a} />
      <path d="M2 34c5-8 11-8 16 0s11 8 16 0 9-6 12-3v10H2Z" fill={b} />
      <path d="M8 18c3-6 7-6 10-1-3 1-7 1-10 1Z" fill={b} />
    </svg>
  );
}

export function CrownIcon({ size = 24, className, title, filled = true }: P & { filled?: boolean }) {
  return (
    <svg viewBox="0 0 48 48" className={className} {...base(size, title)}>
      <path d="M6 16l10 9 8-14 8 14 10-9-4 22H10Z" fill={filled ? '#FFB84D' : '#C9D6E4'} />
      <rect x={9} y={36} width={30} height={6} rx={3} fill={filled ? '#E6942A' : '#B3C2D2'} />
      <circle cx={6} cy={15} r={3.4} fill={filled ? '#FFD45E' : '#DCE6EF'} />
      <circle cx={24} cy={9} r={3.4} fill={filled ? '#FFD45E' : '#DCE6EF'} />
      <circle cx={42} cy={15} r={3.4} fill={filled ? '#FFD45E' : '#DCE6EF'} />
    </svg>
  );
}

export function XpIcon({ size = 24, className, title }: P) {
  return (
    <svg viewBox="0 0 48 48" className={className} {...base(size, title)}>
      <circle cx={24} cy={24} r={20} fill="#43D3A6" />
      <circle cx={24} cy={24} r={15} fill="#7BE8C6" />
      <path d="M24 12l3 8 8 1-6 5 2 9-7-4-7 4 2-9-6-5 8-1Z" fill="#fff" />
    </svg>
  );
}

export function LockIcon({ size = 24, className, title }: P) {
  return (
    <svg viewBox="0 0 48 48" className={className} {...base(size, title)}>
      <path d="M15 22v-5a9 9 0 0 1 18 0v5h-5v-5a4 4 0 0 0-8 0v5Z" fill="#8AA5BC" />
      <rect x={9} y={21} width={30} height={22} rx={7} fill="#9DB6CC" />
      <circle cx={24} cy={30} r={3.4} fill="#fff" />
      <rect x={22.6} y={31} width={2.8} height={6} rx={1.4} fill="#fff" />
    </svg>
  );
}

export function CheckIcon({ size = 24, className, title }: P) {
  return (
    <svg viewBox="0 0 48 48" className={className} {...base(size, title)}>
      <circle cx={24} cy={24} r={21} fill="#43D3A6" />
      <path d="M13.500 25.500l7 7 14-15-4-3.600-10.300 11.100-3-3Z" fill="#fff" />
    </svg>
  );
}

export function HintIcon({ size = 24, className, title }: P) {
  return (
    <svg viewBox="0 0 48 48" className={className} {...base(size, title)}>
      <circle cx={24} cy={20} r={15} fill="#FFD45E" />
      <rect x={17} y={33} width={14} height={8} rx={4} fill="#E6B93E" />
      <rect x={19} y={40} width={10} height={4} rx={2} fill="#C9D6E4" />
      <circle cx={19} cy={15} r={4} fill="#FFF3B8" />
    </svg>
  );
}

export function BubbleIcon({ size = 24, className, title }: P) {
  return (
    <svg viewBox="0 0 48 48" className={className} {...base(size, title)}>
      <circle cx={24} cy={26} r={17} fill="#8ED6FB" />
      <circle cx={24} cy={26} r={13} fill="#BDE7FF" />
      <circle cx={18} cy={20} r={4.5} fill="#fff" />
    </svg>
  );
}
