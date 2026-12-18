import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BlocklyEditor, type EditorHandle } from '../blocks/BlocklyEditor';
import { Stage, type StageHandle } from '../stage/Stage';
import { LEVEL_BY_ID } from '../curriculum';
import { runProgram } from '../engine/run';
import { Button } from '../ui/Button';
import { useApp } from '../store/app';

const demo = LEVEL_BY_ID['w1l1'];

export default function TryDemo() {
  const { t } = useTranslation();
  const editor = useRef<EditorHandle>(null);
  const stage = useRef<StageHandle>(null);
  const [state, setState] = useState<'idle' | 'ok' | 'fail'>('idle');
  const run = async () => {
    const r = runProgram(demo, editor.current?.getProgram() ?? []);
    await stage.current?.play(r.trace, { speed: 2, onHighlight: (b) => editor.current?.highlight(b) });
    setState(r.outcome === 'success' ? 'ok' : 'fail');
  };
  return (
    <div className="grid w-full gap-4 text-left md:grid-cols-2">
      <div className="card-tint p-2">
        <Stage
          ref={stage}
          spec={demo.spec}
          reduced={useApp.getState().settings.reduceMotion}
          className="block w-full"
          label={t('level.w1l1.goal')}
        />
      </div>
      <div className="flex flex-col gap-3">
        <div className="relative h-64 overflow-hidden rounded-[28px] bg-sky-100">
          <BlocklyEditor ref={editor} toolbox={demo.toolbox} className="absolute inset-0" />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button tone="mint" size="lg" onClick={() => void run()}>
            {t('play.run')}
          </Button>
          <Button
            tone="soft"
            onClick={() => {
              stage.current?.reset();
              setState('idle');
            }}
          >
            {t('play.reset')}
          </Button>
          <span
            role="status"
            className="font-display font-bold"
            style={{ color: state === 'ok' ? '#0B7D63' : '#B8432F' }}
          >
            {state === 'ok' ? t('play.win.sub') : state === 'fail' ? t('play.fail.goal_not_reached') : ''}
          </span>
        </div>
      </div>
    </div>
  );
}
