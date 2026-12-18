import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useApp } from '../store/app';
import { Avatar } from '../avatar';
import { Button, LinkButton } from '../ui/Button';
import { Dialog } from '../ui/Dialog';
import { PicturePad } from '../ui/PicturePad';
import { RakoSay } from '../ui/RakoSay';
import { SaveCodeDialog } from '../ui/SaveCodeDialog';
import type { Profile } from '../progression';

/** "Who's playing?" — profile picker with optional picture lock. */
export default function Who() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const ready = useApp((s) => s.ready);
  const profiles = useApp((s) => s.profiles);
  const select = useApp((s) => s.selectProfile);
  const [locked, setLocked] = useState<Profile | null>(null);
  const [wrong, setWrong] = useState(false);
  const [codeOpen, setCodeOpen] = useState(false);
  const go = async (p: Profile, seq?: string[]) => {
    const r = await select(p.id, seq);
    if (r === 'ok') navigate('/map');
    else setWrong(true);
  };
  if (!ready) return null;
  return (
    <div className="min-h-screen bg-lagoon-200 px-4 py-8">
      <div className="mx-auto flex max-w-3xl flex-col gap-5">
        <RakoSay pose="wave">{t('onboarding.who')}</RakoSay>
        <div className="card">
          <ul className="m-0 grid list-none grid-cols-2 gap-4 p-0 sm:grid-cols-3">
            {profiles.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  className="tile flex w-full flex-col items-center gap-2 p-3"
                  onClick={() => (p.lock ? (setWrong(false), setLocked(p)) : void go(p))}
                >
                  <Avatar config={p.avatar} size={84} />
                  <span className="font-display font-bold">{p.name}</span>
                  {p.lock && <span className="text-sm text-ink-600">🔒</span>}
                </button>
              </li>
            ))}
            <li>
              <LinkButton to="/start" tone="mint" className="h-full w-full flex-col !rounded-[28px] !py-6">
                + {t('onboarding.newPlayer')}
              </LinkButton>
            </li>
          </ul>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <Button tone="soft" onClick={() => setCodeOpen(true)}>
            {t('onboarding.haveCode')}
          </Button>
          <LinkButton to="/" tone="soft">
            {t('common.back')}
          </LinkButton>
        </div>
      </div>
      <Dialog open={!!locked} onClose={() => setLocked(null)} title={t('onboarding.lockEnter')}>
        {locked && (
          <div className="flex flex-col items-center gap-3">
            <Avatar config={locked.avatar} size={72} />
            <PicturePad labelKey="onboarding.lockEnter" onComplete={(seq) => void go(locked, seq)} />
            {wrong && (
              <p className="m-0 font-semibold" role="alert" style={{ color: '#B8432F' }}>
                {t('onboarding.lockWrong')}
              </p>
            )}
            <Button tone="soft" onClick={() => setLocked(null)}>
              {t('common.cancel')}
            </Button>
          </div>
        )}
      </Dialog>
      <SaveCodeDialog
        open={codeOpen}
        onClose={() => setCodeOpen(false)}
        importOnly
        onImported={() => navigate('/map')}
      />
    </div>
  );
}
