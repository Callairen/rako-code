import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { RakoSay } from '../ui/RakoSay';
import { Button } from '../ui/Button';
import { buildDemoProfile } from '../persistence';
import { useApp } from '../store/app';

export default function About() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [done, setDone] = useState(false);
  const load = async () => {
    const demo = buildDemoProfile();
    await useApp.getState().importFromText(JSON.stringify({ app: 'rako-code', profile: demo }));
    setDone(true);
    navigate('/map');
  };
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4">
      <h1 className="m-0">{t('about.title')}</h1>
      <RakoSay pose="wave">{t('about.body')}</RakoSay>
      <p>{t('about.license')}</p>
      <p>{t('about.privacy')}</p>
      <Button tone="sun" className="self-start" onClick={() => void load()}>
        {t('about.demo')}
      </Button>
      {done && <p role="status">{t('about.demoDone')}</p>}
    </div>
  );
}
