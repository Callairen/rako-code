import { NavLink, Outlet, Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useApp } from '../store/app';
import { StatPills } from './Pills';
import { Avatar } from '../avatar';
import { Rako } from '../mascot';
import { WaveStrip } from '../art/Waves';

const LINKS = [
  ['/map', 'nav.map'],
  ['/aquarium', 'nav.aquarium'],
  ['/badges', 'nav.badges'],
  ['/avatar', 'nav.avatar'],
  ['/leaderboard', 'nav.leaderboard'],
] as const;

export function Layout() {
  const { t } = useTranslation();
  const profile = useApp((s) => s.profile);
  const linkCls = () => 'nav-link';
  return (
    <div className="flex min-h-screen flex-col">
      <a className="skip-link" href="#main">
        {t('nav.skipToContent')}
      </a>
      <header className="no-print bg-white shadow-[0_6px_0_0_var(--lagoon-200)]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-2">
          <Link
            to={profile ? '/map' : '/'}
            className="flex items-center gap-2 no-underline"
            aria-label={t('app.name')}
          >
            <Rako pose="idle" size={44} animated={false} />
            <span className="font-display text-xl font-bold text-deep-700">{t('app.name')}</span>
          </Link>
          <nav aria-label={t('common.menu')} className="flex flex-wrap items-center gap-1">
            {profile &&
              LINKS.map(([to, k]) => (
                <NavLink key={to} to={to} className={linkCls}>
                  {t(k)}
                </NavLink>
              ))}
          </nav>
          <div className="ml-auto flex items-center gap-3">
            {profile && <StatPills profile={profile} />}
            {profile ? (
              <Link to="/profile" aria-label={t('nav.profile')}>
                <Avatar config={profile.avatar} size={44} />
              </Link>
            ) : (
              <NavLink to="/who" className={linkCls}>
                {t('common.play')}
              </NavLink>
            )}
          </div>
        </div>
      </header>
      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        <Outlet />
      </main>
      <footer className="no-print">
        <div className="relative h-10 overflow-hidden">
          <WaveStrip color="#BDE7FF" height={40} />
        </div>
        <div className="bg-lagoon-200 px-4 py-3 text-center text-sm">
          <NavLink to="/settings" className="mx-2 underline">
            {t('nav.settings')}
          </NavLink>
          <NavLink to="/teacher" className="mx-2 underline">
            {t('nav.teacher')}
          </NavLink>
          <NavLink to="/about" className="mx-2 underline">
            {t('nav.about')}
          </NavLink>
        </div>
      </footer>
    </div>
  );
}
