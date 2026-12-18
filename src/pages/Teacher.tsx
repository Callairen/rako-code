import { useState } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useApp } from '../store/app';
import { WORLDS, LEVELS } from '../curriculum';
import { hashSecret, verifySecret } from '../persistence';
import { Button } from '../ui/Button';
import { Avatar } from '../avatar';
import { levelFromXp } from '../progression';

/** Teacher Hub, protected by a 4-digit adult PIN (light protection for shared devices). */
export default function Teacher() {
  const { t } = useTranslation();
  const settings = useApp((s) => s.settings);
  const set = useApp((s) => s.setSettings);
  const profiles = useApp((s) => s.profiles);
  const [open, setOpen] = useState(false);
  const [pin, setPin] = useState('');
  const [err, setErr] = useState(false);
  const hasPin = !!settings.adultPin;

  if (!open) {
    return (
      <form
        className="card mx-auto flex max-w-sm flex-col gap-3"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!/^\d{4}$/.test(pin)) return setErr(true);
          if (!hasPin) {
            await set({ adultPin: await hashSecret(pin) });
            return setOpen(true);
          }
          if (await verifySecret(pin, settings.adultPin!)) setOpen(true);
          else setErr(true);
        }}
      >
        <h1 className="m-0 text-2xl">{t('teacher.pinTitle')}</h1>
        <p className="m-0">{hasPin ? t('teacher.pinHelp') : t('teacher.pinSet')}</p>
        <input
          className="field text-center text-2xl tracking-widest"
          inputMode="numeric"
          maxLength={4}
          type="password"
          autoComplete="off"
          value={pin}
          onChange={(e) => {
            setPin(e.target.value.replace(/\D/g, ''));
            setErr(false);
          }}
          aria-label={t('teacher.pinTitle')}
        />
        {err && (
          <p role="alert" className="m-0 font-semibold" style={{ color: '#B8432F' }}>
            {t('teacher.pinWrong')}
          </p>
        )}
        <Button tone="mint" type="submit">
          {t('common.ok')}
        </Button>
      </form>
    );
  }
  return (
    <div className="flex flex-col gap-5">
      <h1 className="m-0">{t('teacher.title')}</h1>
      <section className="card flex flex-col gap-3">
        <label className="flex items-center justify-between gap-4 font-display font-semibold">
          <span>
            {t('teacher.classroom')}
            <small className="block font-body font-normal">{t('teacher.classroomHelp')}</small>
          </span>
          <input
            type="checkbox"
            role="switch"
            className="h-7 w-12"
            checked={settings.classroom}
            onChange={(e) => void set({ classroom: e.target.checked })}
          />
        </label>
        <label className="flex items-center justify-between gap-4 font-display font-semibold">
          {t('teacher.timeLimit')}
          <input
            type="number"
            min={0}
            max={240}
            className="field !w-24"
            value={settings.dailyLimitMin}
            onChange={(e) =>
              void set({ dailyLimitMin: Math.max(0, Math.min(240, Number(e.target.value) || 0)) })
            }
          />
        </label>
        <label className="flex items-center justify-between gap-4 font-display font-semibold">
          {t('teacher.leaderboardToggle')}
          <input
            type="checkbox"
            role="switch"
            className="h-7 w-12"
            checked={settings.leaderboard}
            onChange={(e) => void set({ leaderboard: e.target.checked })}
          />
        </label>
      </section>
      <section className="card">
        <h2 className="m-0 mb-2 text-xl">{t('teacher.plans')}</h2>
        <ul className="m-0 flex list-none flex-wrap gap-3 p-0">
          {WORLDS.map((w) => (
            <li key={w.id}>
              <Link className="pebble pebble-soft pebble-sm no-underline" to={`/teacher/plan/${w.id}`}>
                {t('common.world')} {w.id}: {t(`worlds.${w.id}.name`)}
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section className="card overflow-auto">
        <h2 className="m-0 mb-2 text-xl">{t('teacher.students')}</h2>
        <table className="w-full text-left">
          <thead>
            <tr>
              <th scope="col" />
              <th scope="col">{t('common.name')}</th>
              <th scope="col">{t('common.level')}</th>
              <th scope="col">XP</th>
              <th scope="col">{t('teacher.progress')}</th>
            </tr>
          </thead>
          <tbody>
            {profiles.map((p) => {
              const done = LEVELS.filter((l) => p.levels[l.id]).length;
              return (
                <tr key={p.id}>
                  <td>
                    <Avatar config={p.avatar} size={36} />
                  </td>
                  <td>{p.name}</td>
                  <td>{levelFromXp(p.xp)}</td>
                  <td>{p.xp}</td>
                  <td>
                    <span
                      className="inline-block h-3 w-32 overflow-hidden rounded-full bg-lagoon-200 align-middle"
                      role="img"
                      aria-label={`${done}/${LEVELS.length}`}
                    >
                      <span
                        className="block h-full bg-mint-400"
                        style={{ width: `${(done / LEVELS.length) * 100}%` }}
                      />
                    </span>{' '}
                    {done}/{LEVELS.length}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </div>
  );
}
