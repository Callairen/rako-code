import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BlocklyEditor, type EditorHandle } from '../blocks/BlocklyEditor';
import { Stage, type StageHandle } from '../stage/Stage';
import { runProgram } from '../engine/run';
import type { CanvasSpec } from '../engine';
import { Button } from '../ui/Button';
import { useApp } from '../store/app';

const SPEC: CanvasSpec = { mode: 'canvas', start: { x: 200, y: 300, heading: 0 }, target: '' };
const TOOLBOX = [
  'fd',
  'turn',
  'repeat',
  'color',
  'penUp',
  'penDown',
  'set',
  'change',
  'varGet',
  'def',
  'call',
] as const;

/** Unlocked after world 4: draw anything, then save it as a PNG. */
export default function FreeCanvas() {
  const { t } = useTranslation();
  const editor = useRef<EditorHandle>(null);
  const stage = useRef<StageHandle>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const reduced = useApp((s) => s.settings.reduceMotion);
  const [busy, setBusy] = useState(false);

  const run = async () => {
    setBusy(true);
    const r = runProgram({ spec: SPEC }, editor.current?.getProgram() ?? []);
    await stage.current?.play(r.trace, { speed: 3, onHighlight: (b) => editor.current?.highlight(b) });
    setBusy(false);
  };
  const png = () => {
    const svg = wrap.current?.querySelector('svg');
    if (!svg) return;
    const xml = new XMLSerializer().serializeToString(svg);
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = c.height = 800;
      c.getContext('2d')!.drawImage(img, 0, 0, 800, 800);
      c.toBlob((b) => {
        if (!b) return;
        const a = document.createElement('a');
        a.href = URL.createObjectURL(b);
        a.download = 'rako-drawing.png';
        a.click();
      });
    };
    img.src =
      'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(
        xml.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" '),
      );
  };
  return (
    <div className="flex flex-col gap-4">
      <h1 className="m-0">{t('freeCanvas.title')}</h1>
      <p className="m-0">{t('freeCanvas.help')}</p>
      <div className="grid gap-4 lg:grid-cols-2">
        <div ref={wrap} className="card-tint p-2">
          <Stage
            ref={stage}
            spec={SPEC}
            mini
            reduced={reduced}
            className="block w-full"
            label={t('freeCanvas.title')}
          />
        </div>
        <div className="relative h-[60vh] min-h-[400px] overflow-hidden rounded-[28px] bg-sky-100">
          <BlocklyEditor ref={editor} toolbox={[...TOOLBOX]} className="absolute inset-0" />
        </div>
      </div>
      <div className="flex gap-3">
        <Button tone="mint" size="lg" disabled={busy} onClick={() => void run()}>
          {t('play.run')}
        </Button>
        <Button tone="soft" onClick={() => stage.current?.reset()}>
          {t('play.reset')}
        </Button>
        <Button tone="sun" onClick={png}>
          {t('freeCanvas.png')}
        </Button>
      </div>
    </div>
  );
}
