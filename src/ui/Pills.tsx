import { useTranslation } from 'react-i18next';
import { levelFromXp, levelProgress, type Profile } from '../progression';
import { currentStreak } from '../progression';
import { ShellIcon, StarIcon, WaveIcon } from './Icons';

/** Compact HUD: level + XP ring bar, shells, wave streak. */
export function StatPills({ profile }: { profile: Profile }) {
  const { t } = useTranslation();
  const lvl = levelFromXp(profile.xp);
  const prog = levelProgress(profile.xp);
  const streak = currentStreak(profile, Date.now());
  const stars = Object.values(profile.levels).reduce((n, l) => n + l.stars, 0);
  return (
    <ul className="m-0 flex list-none flex-wrap items-center gap-2 p-0 font-display text-sm font-semibold">
      <li className="chip" title={t('common.level')}>
        <span className="font-bold">Lv {lvl}</span>
        <span
          className="relative ml-1 inline-block h-2.5 w-16 overflow-hidden rounded-full bg-lagoon-200"
          role="progressbar"
          aria-valuenow={Math.round(prog.ratio * 100)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="XP"
        >
          <span
            className="absolute inset-y-0 left-0 rounded-full bg-mint-400"
            style={{ width: `${Math.round(prog.ratio * 100)}%` }}
          />
        </span>
      </li>
      <li className="chip">
        <StarIcon size={20} title={t('common.stars')} /> {stars}
      </li>
      <li className="chip">
        <ShellIcon size={20} title={t('common.shells')} /> {profile.shells}
      </li>
      <li className="chip">
        <WaveIcon size={20} title={t('streak.title')} active={streak > 0} /> {streak}
      </li>
    </ul>
  );
}

export function Stars({ n, max = 3, size = 22 }: { n: number; max?: number; size?: number }) {
  return (
    <span className="inline-flex" role="img" aria-label={`${n} / ${max}`}>
      {Array.from({ length: max }, (_, i) => (
        <StarIcon key={i} size={size} filled={i < n} />
      ))}
    </span>
  );
}
