import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router';
import { playSfx } from '../audio/sfx';

type Tone = 'primary' | 'sun' | 'mint' | 'coral' | 'deep' | 'soft';
type Size = 'sm' | 'md' | 'lg';
const toneClass: Record<Tone, string> = {
  primary: '',
  sun: 'pebble-sun',
  mint: 'pebble-mint',
  coral: 'pebble-coral',
  deep: 'pebble-deep',
  soft: 'pebble-soft',
};
const sizeClass: Record<Size, string> = { sm: 'pebble-sm', md: '', lg: 'pebble-lg' };
const cls = (tone: Tone, size: Size, extra?: string) =>
  ['pebble', toneClass[tone], sizeClass[size], extra].filter(Boolean).join(' ');

interface Common {
  tone?: Tone;
  size?: Size;
  icon?: ReactNode;
}

export function Button({
  tone = 'primary',
  size = 'md',
  icon,
  className,
  children,
  onClick,
  ...rest
}: Common & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={cls(tone, size, className)}
      onClick={(e) => {
        playSfx('click');
        onClick?.(e);
      }}
      {...rest}
    >
      {icon}
      {children}
    </button>
  );
}

export function LinkButton({
  tone = 'primary',
  size = 'md',
  icon,
  className,
  children,
  ...rest
}: Common & LinkProps) {
  return (
    <Link className={cls(tone, size, className)} onClick={() => playSfx('click')} {...rest}>
      {icon}
      {children}
    </Link>
  );
}
