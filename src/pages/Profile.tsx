import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useApp } from '../store/app';
import { Avatar } from '../avatar';
import {
  levelFromXp,
  levelProgress,
  TITLE_KEYS,
  titleKeyForLevel,
  currentStreak,
  FLOAT_PRICE,
  MAX_FLOATS,
} from '../progression';
import { MISSION_BY_ID, MISSION_SHELLS, MISSION_XP } from '../progression/missions';
import { Button } from '../ui/Button';
import { Dialog } from '../ui/Dialog';
import { PicturePad } from '../ui/PicturePad';
import { SaveCodeDialog } from '../ui/SaveCodeDialog';
import { WaveIcon, CheckIcon } from '../ui/Icons';
import { Stars } from '../ui/Pills';

void TITLE_KEYS;
export default function Profile() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const profile = useApp((s) => s.profile)!;
  const { leaveProfile, deleteProfile, setLock, purchase } = useApp.getState();
  const [code, setCode] = useState(false);
  const [lockOpen, setLockOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const lvl = levelFromXp(profile.xp);
  const prog = levelProgress(profile.xp);
  const stars = Object.values(profile.levels).reduce((n, l) => n + l.stars, 0);
  const streak = currentStreak(profile, Date.now());
  return (
    <div className="grid gap-6 md:grid-cols-[280px_1fr]">
      <div className="card flex flex-col items-center gap-2 self-start text-center">
        <Avatar config={profile.avatar} size={160} />
        <h1 className="m-0 text-2xl">{profile.name}</h1>
        <p className="m-0 font-semibold">
          {t(`titles.${titleKeyForLevel(lvl)}`)} · Lv {lvl}
        </p>
        <div
          className="h-3 w-full overflow-hidden rounded-full bg-lagoon-200"
          role="progressbar"
          aria-valuenow={Math.round(prog.ratio * 100)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="XP"
        >
          <div className="h-full rounded-full bg-mint-400" style={{ width: `${prog.ratio * 100}%` }} />
        </div>
        <p className="m-0 text-sm">{profile.xp} XP</p>
        <Button tone="soft" size="sm" onClick={() => navigate('/avatar')}>
          {t('nav.avatar')}
        </Button>
      </div>
      <div className="flex flex-col gap-5">
        <section className="card grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label={t('profile.totalXp')} value={profile.xp} />
          <Stat label={t('profile.stars')} value={stars} />
          <Stat label={t('profile.fish')} value={profile.fish.length} />
          <Stat
            label={t('profile.playTime')}
            value={t('profile.min', { n: Math.round(profile.stats.seconds / 60) })}
          />
        </section>
        <section className="card">
          <h2 className="m-0 mb-2 flex items-center gap-2 text-xl">
            <WaveIcon size={26} />
            {t('streak.title')}: {t('streak.days', { n: streak })}
          </h2>
          <p className="m-0">
            {t('streak.goal', { n: profile.dailyGoal })} · {profile.daily.completed}/{profile.dailyGoal}
          </p>
          <p className="m-0">{t('streak.floats', { n: profile.floats })}</p>
          <Button
            tone="sun"
            size="sm"
            className="mt-2"
            disabled={profile.floats >= MAX_FLOATS || profile.shells < FLOAT_PRICE}
            onClick={() => void purchase('float', 'float', FLOAT_PRICE)}
          >
            {t('streak.buyFloat', { n: FLOAT_PRICE })}
          </Button>
        </section>
        <section className="card">
          <h2 className="m-0 mb-2 text-xl">{t('missions.title')}</h2>
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {profile.daily.missions.map((m) => (
              <li key={m.id} className="flex items-center gap-3">
                {m.done ? <CheckIcon size={24} /> : <span className="h-6 w-6 rounded-full bg-lagoon-200" />}
                <span className="flex-1 font-semibold">
                  {MISSION_BY_ID[m.id] ? t(`missions.${m.id}`) : m.id}
                </span>
                <span className="text-sm">
                  {m.progress}/{m.target}
                </span>
                <span className="text-xs">
                  +{MISSION_XP} XP +{MISSION_SHELLS}
                </span>
              </li>
            ))}
          </ul>
        </section>
        <section className="card flex flex-wrap gap-3">
          <Button tone="deep" onClick={() => setCode(true)}>
            {t('profile.saveCode')}
          </Button>
          <Button tone="soft" onClick={() => setLockOpen(true)}>
            {t('profile.lockSet')}
          </Button>
          {profile.lock && (
            <Button tone="soft" onClick={() => void setLock(null)}>
              {t('profile.lockRemove')}
            </Button>
          )}
          <Button
            tone="soft"
            onClick={async () => {
              await leaveProfile();
              navigate('/who');
            }}
          >
            {t('profile.switch')}
          </Button>
          <Button tone="coral" onClick={() => setConfirm(true)}>
            {t('profile.deleteProfile')}
          </Button>
        </section>
        <Stars n={Math.min(3, Math.floor(stars / 20))} />
      </div>
      <SaveCodeDialog open={code} onClose={() => setCode(false)} />
      <Dialog open={lockOpen} onClose={() => setLockOpen(false)} title={t('onboarding.lockTitle')}>
        <PicturePad
          onComplete={async (seq) => {
            await setLock(seq);
            setLockOpen(false);
          }}
        />
      </Dialog>
      <Dialog open={confirm} onClose={() => setConfirm(false)} title={t('profile.deleteProfile')}>
        <p>{t('profile.confirmDelete')}</p>
        <div className="flex gap-3">
          <Button
            tone="coral"
            onClick={async () => {
              await deleteProfile(profile.id);
              navigate('/who');
            }}
          >
            {t('common.delete')}
          </Button>
          <Button tone="soft" onClick={() => setConfirm(false)}>
            {t('common.cancel')}
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="text-center">
      <div className="font-display text-2xl font-bold">{value}</div>
      <div className="text-sm">{label}</div>
    </div>
  );
}
