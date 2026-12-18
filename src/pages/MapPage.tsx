import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { LEVELS, WORLDS, levelsOfWorld, quizOfWorld } from '../curriculum';
import {
  isFreeCanvasUnlocked,
  isQuizUnlocked,
  isWorldUnlocked,
  levelStatus,
  nextRecommended,
} from '../curriculum/unlock';
import { useApp, unlockView } from '../store/app';
import { WorldScene } from '../art/Scenes';
import { Stars } from '../ui/Pills';
import { LockIcon, CrownIcon, CheckIcon } from '../ui/Icons';
import { LinkButton } from '../ui/Button';
import { Rako } from '../mascot';
import { RakoSay } from '../ui/RakoSay';
import { Fish } from '../art/Fish';
import { fishInfo } from '../curriculum/fish';

/** Adventure map: six world scenes, each with a winding row of level nodes, a quiz node and a jump test. */
export default function MapPage() {
  const { t } = useTranslation();
  const profile = useApp((s) => s.profile)!;
  const classroom = useApp((s) => s.settings.classroom);
  const view = unlockView(profile, classroom);
  const rec = nextRecommended(view);
  void quizOfWorld;
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="m-0">{t('map.title')}</h1>
        {rec && (
          <LinkButton to={`/play/${rec.id}`} tone="mint" size="lg">
            {t('map.continue')}
          </LinkButton>
        )}
      </div>
      {WORLDS.map((w) => {
        const unlocked = isWorldUnlocked(w.id, view);
        const levels = levelsOfWorld(w.id);
        const quiz = quizOfWorld(w.id);
        void quiz;
        const quizState = profile.quizzes[w.id];
        return (
          <section
            key={w.id}
            aria-labelledby={`w${w.id}`}
            className="relative overflow-hidden rounded-[32px] bg-white shadow-[0_8px_0_0_var(--lagoon-200)]"
          >
            <WorldScene world={w.id} className="absolute inset-0 h-full w-full opacity-70" />
            <div className="relative flex flex-col gap-4 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="m-0 font-display text-sm font-semibold uppercase tracking-wide opacity-80">
                    {t('common.world')} {w.id}
                  </p>
                  <h2 id={`w${w.id}`} className="m-0 text-2xl">
                    {t(`worlds.${w.id}.name`)}
                  </h2>
                </div>
                <Link to={`/world/${w.id}/intro`} className="pebble pebble-soft pebble-sm no-underline">
                  {t('map.intro')}
                </Link>
              </div>
              {unlocked ? (
                <ol className="m-0 flex list-none flex-wrap gap-4 p-0">
                  {levels.map((l, i) => {
                    const st = levelStatus(l, view);
                    const rec = profile.levels[l.id];
                    const fi = fishInfo(l.reward);
                    const content = (
                      <span
                        className="flex flex-col items-center gap-1"
                        style={{ marginTop: i % 2 ? 14 : 0 }}
                      >
                        <span
                          className={`grid h-16 w-16 place-items-center rounded-full font-display text-xl font-bold shadow-[0_6px_0_0_var(--deep-700)] ${st === 'done' ? 'bg-mint-400' : st === 'available' ? 'bg-sun-300' : 'bg-white'}`}
                        >
                          {st === 'locked' ? (
                            <LockIcon size={30} title={t('common.locked')} />
                          ) : st === 'done' && fi ? (
                            <Fish species={fi.species} variant={fi.variant} size={44} />
                          ) : l.difficulty === 'hard' ? (
                            <CrownIcon size={32} />
                          ) : (
                            i + 1
                          )}
                        </span>
                        {st === 'done' ? <Stars n={rec?.stars ?? 0} size={16} /> : <span className="h-4" />}
                      </span>
                    );
                    return (
                      <li key={l.id}>
                        {st === 'locked' ? (
                          <span
                            aria-label={`${t('common.level')} ${i + 1}: ${t('common.locked')}`}
                            className="opacity-70"
                          >
                            {content}
                          </span>
                        ) : (
                          <Link
                            to={`/play/${l.id}`}
                            className="no-underline"
                            aria-label={`${t('common.level')} ${i + 1}${l.difficulty === 'hard' ? ` (${t('map.hard')})` : ''}`}
                          >
                            {content}
                          </Link>
                        )}
                      </li>
                    );
                  })}
                  <li>
                    {isQuizUnlocked(w.id, view) ? (
                      <Link to={`/quiz/${w.id}`} className="pebble pebble-coral no-underline">
                        {quizState?.passed ? <CheckIcon size={22} /> : null}
                        {t('map.quizBtn')}
                      </Link>
                    ) : (
                      <span className="pebble" aria-disabled="true">
                        <LockIcon size={22} />
                        {t('map.quizBtn')}
                      </span>
                    )}
                  </li>
                </ol>
              ) : (
                <div className="flex flex-wrap items-center gap-3 rounded-3xl bg-white/80 p-4">
                  <LockIcon size={36} />
                  <p className="m-0 max-w-md text-sm font-semibold">{t('map.lockedWorld')}</p>
                  <LinkButton to={`/quiz/${w.id}?jump=1`} tone="deep" size="sm">
                    {t('quiz.jump')}
                  </LinkButton>
                </div>
              )}
            </div>
          </section>
        );
      })}
      {isFreeCanvasUnlocked(view) && (
        <section className="card flex flex-wrap items-center gap-4">
          <Rako pose="point" size={90} />
          <h2 className="m-0">{t('map.freeCanvas')}</h2>
          <LinkButton to="/free-canvas" tone="sun">
            {t('common.play')}
          </LinkButton>
        </section>
      )}
      {LEVELS.length === 0 && <RakoSay>…</RakoSay>}
    </div>
  );
}
