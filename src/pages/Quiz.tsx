import { useMemo, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { QUIZ_PASS_SCORE, quizOfWorld } from '../curriculum';
import { PredictPanel } from '../ui/PredictPanel';
import { Button } from '../ui/Button';
import { RakoSay } from '../ui/RakoSay';
import { RewardsView } from '../ui/RewardsView';
import { useApp } from '../store/app';
import type { Reward } from '../progression';
import { playSfx } from '../audio/sfx';

/** Five-question world checkpoint (or the "jump test": the previous world's quiz that opens this world). */
export default function Quiz() {
  const { worldId = '1' } = useParams();
  const [sp] = useSearchParams();
  const jump = sp.get('jump') === '1';
  const target = Number(worldId);
  const source = jump ? target - 1 : target;
  if (!(source >= 1 && source <= 6)) return <Navigate to="/map" replace />;
  return <QuizInner key={`${target}-${jump}`} target={target} source={source} jump={jump} />;
}

function QuizInner({ target, source, jump }: { target: number; source: number; jump: boolean }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const quiz = useMemo(() => quizOfWorld(source), [source]);
  const completeQuiz = useApp((s) => s.completeQuiz);
  const jumpTest = useApp((s) => s.jumpTest);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<boolean | null>(null);
  const [done, setDone] = useState<{ score: number; rewards: Reward[] } | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const id = useRef(`quiz${source}:${jump}:${Date.now()}`);
  const total = quiz.questions.length;
  const q = quiz.questions[i];

  const answer = async (ok: boolean) => {
    playSfx(ok ? 'collect' : 'fail');
    setFeedback(ok);
    const s = score + (ok ? 1 : 0);
    if (ok) setScore(s);
    window.setTimeout(async () => {
      setFeedback(null);
      setPicked(null);
      if (i + 1 < total) return setI(i + 1);
      let rewards: Reward[] = [];
      if (jump) {
        if (s >= QUIZ_PASS_SCORE) await jumpTest(target, s, id.current);
      } else rewards = await completeQuiz({ resultId: id.current, world: source, score: s, total });
      setDone({ score: s, rewards });
    }, 900);
  };

  if (done) {
    const pass = done.score >= QUIZ_PASS_SCORE;
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center gap-4 text-center">
        <RakoSay pose={pass ? 'celebrate' : 'encourage'} live>
          {pass ? t('quiz.pass') : t('quiz.failed')}
        </RakoSay>
        <p className="font-display text-2xl font-bold">{t('quiz.score', { score: done.score, total })}</p>
        <RewardsView rewards={done.rewards} />
        <div className="flex gap-3">
          {!pass && (
            <Button tone="coral" onClick={() => navigate(0)}>
              {t('common.retry')}
            </Button>
          )}
          <Button tone="mint" onClick={() => navigate('/map')}>
            {t('nav.map')}
          </Button>
        </div>
      </div>
    );
  }
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-4">
      <h1 className="m-0">{jump ? t('quiz.jump') : t('quiz.title', { n: source })}</h1>
      <p className="m-0 font-semibold">{t('quiz.q', { n: i + 1, total })}</p>
      <div className="card">
        {q.kind === 'predict' ? (
          <PredictPanel key={i} spec={q.spec} predict={q.predict} onAnswer={(ok) => void answer(ok)} />
        ) : (
          <div className="flex flex-col gap-3">
            <p className="m-0 font-display text-xl font-bold">{t(`quiz.mcq.${source}.${i}.q`)}</p>
            <div className="flex flex-col gap-2" role="radiogroup">
              {(t(`quiz.mcq.${source}.${i}.o`, { returnObjects: true }) as string[]).map((o, k) => (
                <button
                  key={k}
                  type="button"
                  role="radio"
                  aria-checked={picked === k}
                  className={`tile p-3 text-left font-semibold ${picked === k ? 'ring-4 ring-primary-500' : ''}`}
                  onClick={() => setPicked(k)}
                >
                  {o}
                </button>
              ))}
            </div>
            <Button
              tone="mint"
              className="self-start"
              disabled={picked === null}
              onClick={() => picked !== null && void answer(picked === q.answer)}
            >
              {t('play.check')}
            </Button>
          </div>
        )}
      </div>
      {feedback !== null && (
        <p
          className="m-0 text-center font-display text-xl font-bold"
          role="status"
          style={{ color: feedback ? '#0B7D63' : '#B8432F' }}
        >
          {feedback ? t('play.correct') : t('play.wrong')}
        </p>
      )}
    </div>
  );
}
