import type { ReactNode } from 'react';
import { Rako, type Expression, type Pose } from '../mascot';

/** Rako with a speech bubble (a soft filled shape, no outline). */
export function RakoSay({
  children,
  pose = 'idle',
  expression,
  size = 120,
  className = '',
  live = false,
}: {
  children: ReactNode;
  pose?: Pose;
  expression?: Expression;
  size?: number;
  className?: string;
  live?: boolean;
}) {
  return (
    <div className={`flex items-end gap-3 ${className}`}>
      <Rako pose={pose} expression={expression} size={size} className="shrink-0" />
      <div
        className="relative mb-6 rounded-[26px] bg-white px-5 py-3 text-ink-900 shadow-[0_6px_0_0_var(--lagoon-200)]"
        role={live ? 'status' : undefined}
        aria-live={live ? 'polite' : undefined}
      >
        <span
          className="absolute -left-2 bottom-6 h-5 w-5 rotate-45 rounded-sm bg-white"
          aria-hidden="true"
        />
        <div className="relative font-semibold">{children}</div>
      </div>
    </div>
  );
}
