import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Button, LinkButton } from '../ui/Button';
import { RakoSay } from '../ui/RakoSay';
import { Avatar, BASES } from '../avatar';
import { DEFAULT_AVATAR, type AvatarConfig } from '../progression';
import { PicturePad } from '../ui/PicturePad';
import { useApp } from '../store/app';
import { Waves } from '../art/Waves';

/** Onboarding wizard: name → avatar → daily goal → optional picture lock. */
export default function Start() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const create = useApp((s) => s.createProfile);
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState<AvatarConfig>(DEFAULT_AVATAR);
  const [goal, setGoal] = useState<1 | 3 | 5>(3);
  const finish = async (lock?: string[]) => {
    await create({ name: name || 'Rako', avatar, dailyGoal: goal, lock });
    useApp.getState().setSettings({ onboarded: true });
    navigate('/world/1/intro');
  };
  return (
    <div className="relative min-h-screen bg-lagoon-200">
      <div className="mx-auto flex max-w-2xl flex-col gap-5 px-4 py-8">
        <RakoSay pose={step === 3 ? 'point' : 'wave'} live>
          {step === 0
            ? t('rako.welcome')
            : step === 1
              ? t('onboarding.pickAvatar')
              : step === 2
                ? t('onboarding.goalQ')
                : t('onboarding.lockTitle')}
        </RakoSay>
        <div className="card flex flex-col items-center gap-4">
          {step === 0 && (
            <>
              <label className="flex w-full flex-col gap-1 font-display font-semibold">
                {t('onboarding.yourName')}
                <input
                  className="field"
                  value={name}
                  maxLength={24}
                  onChange={(e) => setName(e.target.value)}
                  autoFocus
                />
              </label>
              <Button tone="mint" size="lg" disabled={!name.trim()} onClick={() => setStep(1)}>
                {t('common.next')}
              </Button>
            </>
          )}
          {step === 1 && (
            <>
              <Avatar config={avatar} size={120} title={t('nav.avatar')} />
              <div
                className="flex flex-wrap justify-center gap-2"
                role="radiogroup"
                aria-label={t('avatarItems.slots.base')}
              >
                {BASES.map((b) => (
                  <button
                    key={b}
                    type="button"
                    role="radio"
                    aria-checked={avatar.base === b}
                    className={`tile p-2 ${avatar.base === b ? 'ring-4 ring-primary-500' : ''}`}
                    onClick={() => setAvatar({ ...avatar, base: b })}
                  >
                    <Avatar config={{ ...avatar, base: b }} size={64} bare />
                    <span className="block text-sm font-semibold">{t(`avatarItems.bases.${b}`)}</span>
                  </button>
                ))}
              </div>
              <Button tone="mint" size="lg" onClick={() => setStep(2)}>
                {t('common.next')}
              </Button>
            </>
          )}
          {step === 2 && (
            <>
              <div className="flex gap-3" role="radiogroup" aria-label={t('onboarding.goalQ')}>
                {([1, 3, 5] as const).map((n) => (
                  <button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={goal === n}
                    className={`tile h-20 w-20 font-display text-3xl font-bold ${goal === n ? 'ring-4 ring-primary-500' : ''}`}
                    onClick={() => setGoal(n)}
                  >
                    {n}
                  </button>
                ))}
              </div>
              <Button tone="mint" size="lg" onClick={() => setStep(3)}>
                {t('common.next')}
              </Button>
            </>
          )}
          {step === 3 && (
            <>
              <PicturePad onComplete={(seq) => void finish(seq)} />
              <Button tone="soft" onClick={() => void finish()}>
                {t('common.skip')}
              </Button>
            </>
          )}
        </div>
        <LinkButton to="/" tone="soft" size="sm" className="self-center">
          {t('common.back')}
        </LinkButton>
      </div>
      <Waves top="#BDE7FF" bottom="#F2FAFF" className="block h-16 w-full" />
    </div>
  );
}
