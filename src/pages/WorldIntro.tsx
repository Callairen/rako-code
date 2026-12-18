import { Navigate, useNavigate, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { WorldScene } from '../art/Scenes';
import { RakoSay } from '../ui/RakoSay';
import { Button } from '../ui/Button';
import { levelsOfWorld } from '../curriculum';

export default function WorldIntro() {
  const { id = '1' } = useParams();
  const w = Number(id);
  const { t } = useTranslation();
  const navigate = useNavigate();
  if (!(w >= 1 && w <= 6)) return <Navigate to="/map" replace />;
  const first = levelsOfWorld(w)[0];
  return (
    <div className="relative overflow-hidden rounded-[32px] shadow-[0_8px_0_0_var(--lagoon-200)]">
      <WorldScene world={w} className="absolute inset-0 h-full w-full" />
      <div className="relative flex min-h-[420px] flex-col items-center justify-center gap-5 p-6 text-center">
        <p className="m-0 font-display font-semibold">
          {t('common.world')} {w}
        </p>
        <h1 className="m-0 rounded-3xl bg-white/85 px-6 py-2">{t(`worlds.${w}.name`)}</h1>
        <RakoSay pose="point" size={150}>
          {t(`worlds.${w}.story`)}
        </RakoSay>
        <div className="flex gap-3">
          <Button tone="mint" size="lg" onClick={() => navigate(`/play/${first.id}`)}>
            {t('common.start')}
          </Button>
          <Button tone="soft" onClick={() => navigate('/map')}>
            {t('nav.map')}
          </Button>
        </div>
      </div>
    </div>
  );
}
