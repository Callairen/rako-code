import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { buildGrid } from '../engine/world';
import { parseProgram } from '../engine/dsl';
import { runDsl } from '../engine/run';
import { toJavaScript, toPython } from '../engine/codegen';
import type { CanvasSpec, WorldSpec } from '../engine';
import type { PredictDef, PredictOption } from '../curriculum/types';
import { MiniBlocks } from './MiniBlocks';
import { Button } from './Button';
import { BUBBLE_HEX } from '../stage/Stage';

const CANVAS: CanvasSpec = { mode: 'canvas', start: { x: 200, y: 300, heading: 0 }, target: '' };

function ShapeThumb({ program }: { program: string }) {
  const r = useMemo(() => runDsl({ spec: CANVAS }, program), [program]);
  return (
    <svg viewBox="0 0 400 400" className="h-28 w-28" aria-hidden="true">
      <rect width={400} height={400} rx={36} fill="#E3F4FF" />
      {r.segments.map((s, i) => {
        const n = Math.max(1, Math.round(Math.hypot(s.x2 - s.x1, s.y2 - s.y1) / 8));
        return Array.from({ length: n + 1 }, (_, k) => (
          <circle
            key={`${i}-${k}`}
            cx={s.x1 + ((s.x2 - s.x1) * k) / n}
            cy={s.y1 + ((s.y2 - s.y1) * k) / n}
            r={7}
            fill={BUBBLE_HEX.sky}
          />
        ));
      })}
    </svg>
  );
}

function CellThumb({ spec, x, y }: { spec: WorldSpec; x: number; y: number }) {
  if (spec.mode !== 'grid') return null;
  const g = buildGrid(spec, 1);
  const c = 28;
  return (
    <svg viewBox={`0 0 ${g.w * c} ${g.h * c}`} className="h-20 w-auto max-w-28" aria-hidden="true">
      {g.walls.map((row, yy) =>
        row.map((w, xx) => (
          <rect
            key={`${xx}${yy}`}
            x={xx * c + 1}
            y={yy * c + 1}
            width={c - 2}
            height={c - 2}
            rx={6}
            fill={w ? '#2FA58D' : '#FFE9D6'}
          />
        )),
      )}
      <circle cx={x * c + c / 2} cy={y * c + c / 2} r={c / 2 - 3} fill="#FF6B8B" />
    </svg>
  );
}

function Option({ o, spec }: { o: PredictOption; spec: WorldSpec }) {
  switch (o.kind) {
    case 'cell':
      return <CellThumb spec={spec} x={o.x} y={o.y} />;
    case 'number':
      return <span className="font-display text-4xl font-bold">{o.n}</span>;
    case 'shape':
      return <ShapeThumb program={o.program} />;
    case 'program':
      return (
        <div className="w-full text-left">
          <MiniBlocks program={parseProgram(o.program)} compact />
        </div>
      );
  }
}

/** "Predict the result" question: shows a program (blocks or code), asks which outcome is right. */
export function PredictPanel({
  spec,
  predict,
  onAnswer,
}: {
  spec: WorldSpec;
  predict: PredictDef;
  onAnswer: (correct: boolean, index: number) => void;
}) {
  const { t } = useTranslation();
  const [picked, setPicked] = useState<number | null>(null);
  const program = useMemo(() => parseProgram(predict.program), [predict.program]);
  return (
    <div className="flex flex-col gap-4">
      <p className="m-0 font-display text-xl font-bold">{t(`play.predictQ.${predict.ask}`)}</p>
      {predict.ask !== 'program' && (
        <div className="card-tint">
          {predict.show === 'blocks' ? (
            <MiniBlocks program={program} />
          ) : (
            <pre className="m-0 overflow-auto font-mono text-sm" translate="no">
              {predict.show === 'js' ? toJavaScript(program) : toPython(program)}
            </pre>
          )}
        </div>
      )}
      <div
        className="grid grid-cols-2 gap-3 sm:grid-cols-4"
        role="radiogroup"
        aria-label={t(`play.predictQ.${predict.ask}`)}
      >
        {predict.options.map((o, i) => (
          <button
            key={i}
            type="button"
            role="radio"
            aria-checked={picked === i}
            className={`tile flex min-h-24 items-center justify-center p-3 ${picked === i ? 'ring-4 ring-primary-500' : ''}`}
            onClick={() => setPicked(i)}
          >
            <Option o={o} spec={spec} />
          </button>
        ))}
      </div>
      <Button
        tone="mint"
        className="self-start"
        disabled={picked === null}
        onClick={() => picked !== null && onAnswer(picked === predict.answer, picked)}
      >
        {t('play.check')}
      </Button>
    </div>
  );
}
