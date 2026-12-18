import { useState } from 'react';
import { useTranslation } from 'react-i18next';

const PICS: ((c: string) => React.JSX.Element)[] = [
  (c) => <path d="M24 4l6 13 14 2-10 10 3 14-13-7-13 7 3-14L4 19l14-2Z" fill={c} />,
  (c) => <path d="M24 42C6 30 4 16 13 11c5-3 9 0 11 4 2-4 6-7 11-4 9 5 7 19-11 31Z" fill={c} />,
  (c) => <path d="M30 5a19 19 0 1 0 13 30A16 16 0 0 1 30 5Z" fill={c} />,
  (c) => <path d="M8 40C6 18 20 6 42 6c0 22-12 36-30 36l8-12-12 10Z" fill={c} />,
  (c) => <path d="M24 3c3 9 14 14 14 26a14 14 0 0 1-28 0c0-6 3-9 6-12 0 5 3 7 5 7 0-7-2-14 3-21Z" fill={c} />,
  (c) => <path d="M14 38a10 10 0 0 1-1-20 12 12 0 0 1 23-3 11 11 0 0 1 2 23Z" fill={c} />,
];
const COLORS = ['#FFB800', '#FF6B8B', '#8B9BFF', '#2DB48A', '#FF8A7A', '#2EA8F0'];

/** Picture password: tap `count` pictures in order. A light lock for shared tablets, not real security. */
export function PicturePad({
  count = 3,
  onComplete,
  labelKey = 'onboarding.lockHelp',
}: {
  count?: number;
  onComplete: (seq: string[]) => void;
  labelKey?: string;
}) {
  const { t } = useTranslation();
  const [seq, setSeq] = useState<string[]>([]);
  const names = t('onboarding.pics', { returnObjects: true }) as string[];
  const tap = (i: number) => {
    const next = [...seq, String(i)];
    if (next.length === count) {
      setSeq([]);
      onComplete(next);
    } else setSeq(next);
  };
  return (
    <div className="flex flex-col items-center gap-3">
      <p className="m-0 text-center font-semibold">{t(labelKey)}</p>
      <div className="flex gap-2" aria-hidden="true">
        {Array.from({ length: count }, (_, i) => (
          <span
            key={i}
            className={`h-4 w-4 rounded-full ${i < seq.length ? 'bg-primary-500' : 'bg-lagoon-200'}`}
          />
        ))}
      </div>
      <div className="grid grid-cols-3 gap-3">
        {PICS.map((P, i) => (
          <button
            key={i}
            type="button"
            className="tile grid h-20 w-20 place-items-center"
            onClick={() => tap(i)}
            aria-label={names[i]}
          >
            <svg viewBox="0 0 48 48" width={48} height={48} aria-hidden="true">
              {P(COLORS[i])}
            </svg>
          </button>
        ))}
      </div>
    </div>
  );
}
