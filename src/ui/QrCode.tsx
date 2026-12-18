import { useMemo } from 'react';
import QRCode from 'qrcode';

/** QR code drawn as filled squares (no strokes), generated locally. */
export function QrCode({ text, size = 220, label }: { text: string; size?: number; label?: string }) {
  const qr = useMemo(() => {
    try {
      return QRCode.create(text, { errorCorrectionLevel: 'L' });
    } catch {
      return null;
    }
  }, [text]);
  if (!qr) return null;
  const n = qr.modules.size;
  const data = qr.modules.data;
  const quiet = 3;
  const cells: React.ReactNode[] = [];
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++)
      if (data[y * n + x])
        cells.push(<rect key={`${x}-${y}`} x={x + quiet} y={y + quiet} width={1.02} height={1.02} />);
  return (
    <svg
      viewBox={`0 0 ${n + quiet * 2} ${n + quiet * 2}`}
      width={size}
      height={size}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
    >
      <rect width={n + quiet * 2} height={n + quiet * 2} fill="#fff" />
      <g fill="#12324F">{cells}</g>
    </svg>
  );
}
