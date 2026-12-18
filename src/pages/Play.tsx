import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { programToState } from '../blocks/fromAst';
import { BlocklyEditor, type EditorHandle } from '../blocks/BlocklyEditor';
import { Stage, type StageHandle } from '../stage/Stage';
import { LEVEL_BY_ID, nextLevelId } from '../curriculum';
import { levelStatus } from '../curriculum/unlock';
import { runProgram } from '../engine/run';
import { countBlocks } from '../engine/count';
import { toJavaScript, toPython } from '../engine/codegen';
import type { Program, RunResult } from '../engine';
import { useApp, unlockView } from '../store/app';
import { Button, LinkButton } from '../ui/Button';
import { Dialog } from '../ui/Dialog';
import { RakoSay } from '../ui/RakoSay';
import { MiniBlocks } from '../ui/MiniBlocks';
import { PredictPanel } from '../ui/PredictPanel';
import { RewardsView } from '../ui/RewardsView';
import { StatPills } from '../ui/Pills';
import { Rako } from '../mascot';
import { HintIcon } from '../ui/Icons';
import { clearDraft, loadDraft, saveDraft } from '../ui/useDraft';
import { playSfx, speak } from '../audio/sfx';
import { fishInfo } from '../curriculum/fish';
import { Fish } from '../art/Fish';
import type { Reward } from '../progression';
import { WorldScene } from '../art/Scenes';

const SPEEDS = [0.5, 1, 2, 3];

export default function Play() {
  const { levelId = '' } = useParams();
  const level = LEVEL_BY_ID[levelId];
  const profile = useApp((s) => s.profile);
  const settings = useApp((s) => s.settings);
  if (!level) return <Navigate to="/map" replace />;
  if (!profile) return <Navigate to="/who" replace />;
  const status = levelStatus(level, unlockView(profile, settings.classroom));
  if (status === 'locked') return <Navigate to="/map" replace />;
  return <PlayInner key={levelId} levelId={levelId} />;
}

function PlayInner({ levelId }: { levelId: string }) {
  const level = LEVEL_BY_ID[levelId];
  const { t } = useTranslation();
  const profile = useApp((s) => s.profile)!;
  const settings = useApp((s) => s.settings);
  const completeLevel = useApp((s) => s.completeLevel);
  const editor = useRef<EditorHandle>(null);
  const stage = useRef<StageHandle>(null);
  const program = useRef<Program>(level.startProgram ?? []);
  const started = useRef(Date.now());
  const attempts = useRef(0);
  const [blocks, setBlocks] = useState(() => countBlocks(level.startProgram ?? []));
  const [running, setRunning] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [hints, setHints] = useState(0);
  const [message, setMessage] = useState<{ text: string; ok?: boolean } | null>(null);
  const [win, setWin] = useState<{ rewards: Reward[]; result: RunResult | null } | null>(null);
  const [showCode, setShowCode] = useState(false);
  const [wrongPredict, setWrongPredict] = useState(false);

  const initial = useMemo(() => {
    const draft = loadDraft(profile.id, levelId);
    if (draft) return draft;
    if (level.startProgram?.length)
      return programToState(level.startProgram, { locked: !!level.lockedBlocks });
    return null;
  }, [level, levelId, profile.id]);

  const seed = 1;
  const worldNo = level.world;
  const goal = t(`level.${levelId}.goal`);
  const budgetText = level.blockBudget
    ? t('play.budget', { n: blocks, max: level.blockBudget })
    : t('play.blocksUsed', { n: blocks });

  // Autosave drafts (debounced by React batching + Blockly event coalescing).
  const onChange = useCallback(
    (p: Program, state: Record<string, unknown>) => {
      program.current = p;
      setBlocks(countBlocks(p));
      saveDraft(profile.id, levelId, state);
    },
    [profile.id, levelId],
  );

  useEffect(() => () => stage.current?.cancel(), []);

  const say = (text: string, ok = false) => {
    setMessage({ text, ok });
    if (settings.speech) speak(text, settings.lang);
  };

  const finish = async (result: RunResult | null, usedHint3: boolean, blocksUsed: number) => {
    playSfx('success');
    const rewards = await completeLevel({
      resultId: `${levelId}:${Date.now()}:${attempts.current}`,
      levelId,
      blocksUsed,
      usedHint3,
      hintsUsed: hints,
      attempts: attempts.current,
      seconds: Math.round((Date.now() - started.current) / 1000),
    });
    clearDraft(profile.id, levelId);
    setWin({ rewards, result });
  };

  const run = async () => {
    if (running) return;
    attempts.current++;
    const prog = editor.current?.getProgram() ?? program.current;
    const result = runProgram(level, prog, { seed });
    setMessage(null);
    setRunning(true);
    await stage.current?.play(result.trace, {
      speed,
      onHighlight: (b) => editor.current?.highlight(b),
      onEvent: (e) => {
        if (e.t === 'move') playSfx('step');
        if (e.t === 'collect') playSfx('collect');
      },
    });
    setRunning(false);
    if (result.outcome === 'success') {
      await finish(result, hints >= 3, countBlocks(prog));
    } else {
      playSfx('fail');
      const reason = result.failReason ?? 'goal_not_reached';
      const step = result.failStep ? ` ${t('play.fail.atStep', { n: result.failStep })}` : '';
      say(t(`play.fail.${reason}`) + (reason === 'empty_program' ? '' : step));
    }
  };

  const reset = () => {
    stage.current?.cancel();
    stage.current?.reset();
    editor.current?.highlight(null);
    setRunning(false);
    setMessage(null);
  };

  const hintRef = hints > 0 ? level.hints[Math.min(hints, 3) - 1] : null;
  const revealHint = () => {
    const n = Math.min(3, hints + 1);
    setHints(n);
    const h = level.hints[n - 1];
    if ('key' in h && settings.speech) speak(t(h.key), settings.lang);
  };

  const hasCode = !!level.codeView;
  const reduced = settings.reduceMotion;
  const next = nextLevelId(levelId);
  const fi = fishInfo(level.reward);

  // Predict levels are answered with choices rather than blocks.
  if (level.type === 'predict' && level.predict) {
    return (
      <Shell world={worldNo} title={goal} profile={profile}>
        <div className="mx-auto flex max-w-3xl flex-col gap-4">
          <RakoSay pose="think" live>
            {goal}
          </RakoSay>
          <div className="card">
            <PredictPanel
              spec={level.spec}
              predict={level.predict}
              onAnswer={(ok) => {
                attempts.current++;
                if (ok) void finish(null, false, 0);
                else {
                  playSfx('fail');
                  setWrongPredict(true);
                }
              }}
            />
            {wrongPredict && (
              <p className="mt-3 font-semibold text-coral-400" role="alert" style={{ color: '#B8432F' }}>
                {t('play.wrong')}
              </p>
            )}
          </div>
          <WinDialog open={!!win} win={win} onClose={() => setWin(null)} next={next} fi={fi} />
        </div>
      </Shell>
    );
  }

  return (
    <Shell world={worldNo} title={goal} profile={profile}>
      <div className="mx-auto grid max-w-[1400px] gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <section className="flex flex-col gap-3" aria-label={t('play.goal')}>
          <RakoSay pose={message && !message.ok ? 'encourage' : 'idle'} size={96} live>
            {message?.text ?? goal}
          </RakoSay>
          <div className="card-tint p-2">
            <Stage
              ref={stage}
              spec={level.spec}
              seed={seed}
              fishOrder={level.order}
              reduced={reduced}
              className="mx-auto block max-h-[46vh] w-full"
              label={t('a11y.rakoAt', { x: 0, y: 0 })}
              ghost={undefined}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button tone="mint" size="lg" onClick={() => void run()} disabled={running}>
              {t('play.run')}
            </Button>
            <Button tone="soft" onClick={reset}>
              {t('play.reset')}
            </Button>
            <label className="chip">
              <span>{t('play.speed')}</span>
              <select
                className="field !min-h-0 !py-0"
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                aria-label={t('play.speed')}
              >
                {SPEEDS.map((s) => (
                  <option key={s} value={s}>
                    {s}×
                  </option>
                ))}
              </select>
            </label>
            <span
              className={`chip ${level.blockBudget && blocks > level.blockBudget ? '!bg-coral-400' : ''}`}
              aria-live="polite"
            >
              {budgetText}
            </span>
          </div>
        </section>
        <section className="flex min-h-[420px] flex-col gap-3" aria-label={t('play.workspace')}>
          <div className="relative h-[60vh] min-h-[420px] overflow-hidden rounded-[28px] bg-sky-100 shadow-[0_8px_0_0_var(--lagoon-200)]">
            <BlocklyEditor
              ref={editor}
              toolbox={[...new Set(level.toolbox)]}
              initialState={initial}
              onChange={onChange}
              className="absolute inset-0"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              tone="sun"
              size="sm"
              icon={<HintIcon size={22} />}
              onClick={revealHint}
              disabled={hints >= 3}
            >
              {t('play.hint')} ({3 - hints})
            </Button>
            <Button tone="soft" size="sm" onClick={() => editor.current?.undo()}>
              {t('play.undo')}
            </Button>
            <Button tone="soft" size="sm" onClick={() => editor.current?.redo()}>
              {t('play.redo')}
            </Button>
            <Button
              tone="soft"
              size="sm"
              onClick={() => {
                editor.current?.clear();
                program.current = [];
                setBlocks(0);
              }}
            >
              {t('play.clear')}
            </Button>
            {hasCode && (
              <Button tone="deep" size="sm" onClick={() => setShowCode((v) => !v)}>
                {t('play.viewCode')}
              </Button>
            )}
          </div>
          {hintRef && (
            <div className="card-tint">
              {'key' in hintRef ? (
                <p className="m-0 font-semibold">{t(hintRef.key)}</p>
              ) : (
                <div>
                  <p className="m-0 mb-2 font-semibold">{t('play.ghost')}</p>
                  <MiniBlocks program={level.referenceSolution} compact />
                </div>
              )}
            </div>
          )}
          {hasCode && showCode && (
            <pre className="card-tint m-0 overflow-auto font-mono text-sm" translate="no">
              {level.codeView === 'python' ? toPython(program.current) : toJavaScript(program.current)}
            </pre>
          )}
        </section>
      </div>
      <WinDialog
        open={!!win}
        win={win}
        onClose={() => setWin(null)}
        next={next}
        fi={fi}
        code={
          win && level.codeView
            ? level.codeView === 'python'
              ? toPython(program.current)
              : toJavaScript(program.current)
            : undefined
        }
      />
    </Shell>
  );
}

function Shell({
  world,
  title,
  profile,
  children,
}: {
  world: number;
  title: string;
  profile: NonNullable<ReturnType<typeof useApp.getState>['profile']>;
  children: React.ReactNode;
}) {
  const { t } = useTranslation();
  return (
    <div className="relative min-h-screen">
      <WorldScene world={world} className="absolute inset-x-0 top-0 -z-10 h-64 w-full opacity-60" />
      <header className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-2 px-4 py-3">
        <LinkButton to="/map" tone="soft" size="sm">
          {t('common.back')}
        </LinkButton>
        <h1 className="m-0 hidden max-w-xl truncate text-lg sm:block">{title}</h1>
        <StatPills profile={profile} />
      </header>
      <main id="main" className="px-4 pb-10">
        {children}
      </main>
    </div>
  );
}

function WinDialog({
  open,
  win,
  onClose,
  next,
  fi,
  code,
}: {
  open: boolean;
  win: { rewards: Reward[] } | null;
  onClose: () => void;
  next: string | null;
  fi: ReturnType<typeof fishInfo>;
  code?: string;
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  return (
    <Dialog open={open} onClose={onClose} title={t('play.win.title')}>
      <div className="flex flex-col items-center gap-3 text-center">
        <Rako pose="celebrate" expression="excited" size={170} />
        <h2 className="m-0 text-3xl">{t('play.win.title')}</h2>
        <p className="m-0">{t('play.win.sub')}</p>
        {fi && (
          <div className="flex items-center gap-2 rounded-3xl bg-sky-100 px-4 py-2">
            <Fish species={fi.species} variant={fi.variant} size={64} />
            <span className="font-display font-bold">
              {t('play.win.fish')} {t(`fish.species.${fi.species}`)}
            </span>
          </div>
        )}
        {win && <RewardsView rewards={win.rewards.filter((r) => r.type !== 'fish')} />}
        {code && (
          <div className="w-full text-left">
            <p className="m-0 font-display font-bold">{t('play.win.codeTitle')}</p>
            <pre className="card-tint m-0 overflow-auto font-mono text-sm" translate="no">
              {code}
            </pre>
          </div>
        )}
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          {next && (
            <Button tone="mint" size="lg" onClick={() => navigate(`/play/${next}`)}>
              {t('play.win.next')}
            </Button>
          )}
          <Button tone="soft" onClick={() => navigate('/map')}>
            {t('play.win.map')}
          </Button>
          <Button
            tone="soft"
            onClick={() => {
              onClose();
              navigate(0);
            }}
          >
            {t('play.win.replay')}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
