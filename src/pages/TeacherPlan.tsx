import { Navigate, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { WORLDS, levelsOfWorld } from '../curriculum';
import { Button } from '../ui/Button';

/** Printable one-page lesson plan for a world (print stylesheet hides the chrome). */
export default function TeacherPlan() {
  const { worldId = '' } = useParams();
  const { t } = useTranslation();
  const w = WORLDS.find((x) => x.id === Number(worldId));
  if (!w) return <Navigate to="/teacher" replace />;
  const list = (k: string) => t(k, { returnObjects: true }) as string[];
  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-4">
      <div className="no-print flex justify-end">
        <Button tone="deep" onClick={() => window.print()}>
          {t('teacher.print')}
        </Button>
      </div>
      <h1 className="m-0">
        {t('common.world')} {w.id}: {t(`worlds.${w.id}.name`)}
      </h1>
      <p className="m-0">{t(`worlds.${w.id}.story`)}</p>
      <p className="m-0 font-semibold">
        {t('teacher.duration', { n: w.minutes })} · {t('teacher.csta')}: {w.csta.join(', ')}
      </p>
      <h2 className="m-0">{t('teacher.objectives')}</h2>
      <ul>
        {list(`plan.${w.id}.obj`).map((o) => (
          <li key={o}>{o}</li>
        ))}
      </ul>
      <h2 className="m-0">{t('teacher.vocabulary')}</h2>
      <p className="m-0">{list(`plan.${w.id}.vocab`).join(' · ')}</p>
      <h2 className="m-0">{t('teacher.unplugged')}</h2>
      <p className="m-0">{t(`plan.${w.id}.unp`)}</p>
      <h2 className="m-0">{t('common.level')}</h2>
      <ol>
        {levelsOfWorld(w.id).map((l) => (
          <li key={l.id}>{t(`level.${l.id}.goal`)}</li>
        ))}
      </ol>
      <h2 className="m-0">{t('teacher.assessment')}</h2>
      <p className="m-0">{t(`plan.${w.id}.assess`)}</p>
    </article>
  );
}
