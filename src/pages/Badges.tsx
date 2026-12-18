import { useTranslation } from 'react-i18next';
import { BADGES } from '../progression';
import { useApp } from '../store/app';
import { BadgeArt } from '../ui/BadgeArt';

export default function Badges() {
  const { t } = useTranslation();
  const profile = useApp((s) => s.profile)!;
  return (
    <div className="flex flex-col gap-4">
      <h1 className="m-0">{t('badges.title')}</h1>
      <ul className="m-0 grid list-none grid-cols-2 gap-4 p-0 sm:grid-cols-3 lg:grid-cols-4">
        {BADGES.map((b) => {
          const earned = !!profile.badges[b.id];
          const [a, n] = b.progress(profile);
          return (
            <li key={b.id} className="card flex flex-col items-center gap-1 text-center">
              <BadgeArt icon={b.icon} earned={earned} />
              <h2 className="m-0 text-lg">{t(`badges.${b.id}.0`)}</h2>
              <p className="m-0 text-sm">{t(`badges.${b.id}.1`)}</p>
              {earned ? (
                <span className="chip">{t('badges.earned')}</span>
              ) : (
                <span className="text-sm font-semibold text-ink-600">
                  {t('badges.progress', { a: Math.min(a, n), b: n })}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
