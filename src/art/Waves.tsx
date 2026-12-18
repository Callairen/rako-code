/** Layered wave dividers between poster sections (filled shapes only). */
export function Waves({
  top,
  bottom,
  flip = false,
  className = '',
}: {
  top: string;
  bottom: string;
  flip?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`relative w-full overflow-hidden ${className}`}
      style={{ background: top, height: 90, transform: flip ? 'scaleY(-1)' : undefined }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 1440 90" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <path d="M0 40 Q180 0 360 36 T720 34 T1080 38 T1440 28 V90 H0 Z" fill={bottom} opacity={0.35} />
        <path d="M0 56 Q200 20 400 52 T800 50 T1200 52 T1440 46 V90 H0 Z" fill={bottom} opacity={0.6} />
        <path d="M0 70 Q220 44 440 68 T880 66 T1320 68 T1440 64 V90 H0 Z" fill={bottom} />
      </svg>
    </div>
  );
}

/** Slowly sliding wave strip used in hero/footer. */
export function WaveStrip({
  color,
  opacity = 1,
  height = 70,
  speed = 14,
}: {
  color: string;
  opacity?: number;
  height?: number;
  speed?: number;
}) {
  return (
    <div
      className="pointer-events-none absolute inset-x-0 bottom-0 overflow-hidden"
      style={{ height }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 2880 90"
        preserveAspectRatio="none"
        style={{ width: '200%', height: '100%', animation: `rk-wave-slide ${speed}s linear infinite` }}
      >
        <path
          d="M0 45 Q180 0 360 45 T720 45 T1080 45 T1440 45 T1800 45 T2160 45 T2520 45 T2880 45 V90 H0 Z"
          fill={color}
          opacity={opacity}
        />
      </svg>
    </div>
  );
}
