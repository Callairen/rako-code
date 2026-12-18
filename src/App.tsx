import { lazy, Suspense, useEffect } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useApp } from './store/app';
import { Layout } from './ui/Layout';
import { Rako } from './mascot';
import { playSfx } from './audio/sfx';

const Landing = lazy(() => import('./pages/Landing'));
const Start = lazy(() => import('./pages/Start'));
const Who = lazy(() => import('./pages/Who'));
const MapPage = lazy(() => import('./pages/MapPage'));
const WorldIntro = lazy(() => import('./pages/WorldIntro'));
const Play = lazy(() => import('./pages/Play'));
const Quiz = lazy(() => import('./pages/Quiz'));
const Profile = lazy(() => import('./pages/Profile'));
const AvatarPage = lazy(() => import('./pages/AvatarPage'));
const Aquarium = lazy(() => import('./pages/Aquarium'));
const Badges = lazy(() => import('./pages/Badges'));
const Leaderboard = lazy(() => import('./pages/Leaderboard'));
const Teacher = lazy(() => import('./pages/Teacher'));
const TeacherPlan = lazy(() => import('./pages/TeacherPlan'));
const Settings = lazy(() => import('./pages/Settings'));
const About = lazy(() => import('./pages/About'));
const Brand = lazy(() => import('./pages/Brand'));
const FreeCanvas = lazy(() => import('./pages/FreeCanvas'));
const NotFound = lazy(() => import('./pages/NotFound'));

function Loading() {
  const { t } = useTranslation();
  return (
    <div className="grid min-h-[50vh] place-items-center" role="status">
      <div className="text-center">
        <Rako pose="swim" size={120} />
        <p className="m-0 font-display font-semibold">{t('common.loading')}</p>
      </div>
    </div>
  );
}

/** Pages that need a signed-in profile send newcomers to the "who is playing" screen. */
function RequireProfile() {
  const ready = useApp((s) => s.ready);
  const profile = useApp((s) => s.profile);
  if (!ready) return <Loading />;
  if (!profile) return <Navigate to="/who" replace />;
  return <Outlet />;
}

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

/** Stops play when a teacher-set daily time limit is reached (adult PIN lifts it in the Teacher Hub). */
function TimeLimit() {
  const { t } = useTranslation();
  const limit = useApp((s) => s.settings.dailyLimitMin);
  const profile = useApp((s) => s.profile);
  const record = useApp((s) => s.recordPlayTime);
  useEffect(() => {
    if (!profile) return;
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') void record(15);
    }, 15000);
    return () => window.clearInterval(id);
  }, [profile?.id, record]); // eslint-disable-line react-hooks/exhaustive-deps
  const used = profile ? profile.daily.seconds : 0;
  if (!limit || !profile || used < limit * 60) return null;
  playSfx('pop');
  return (
    <div
      className="fixed inset-0 z-[60] grid place-items-center bg-abyss-900/80 p-6"
      role="alertdialog"
      aria-modal="true"
      aria-label={t('teacher.timeUp')}
    >
      <div className="card max-w-md text-center">
        <Rako pose="sleep" size={150} />
        <p className="font-display text-xl font-bold">{t('teacher.timeUp')}</p>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <>
      <ScrollTop />
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/start" element={<Start />} />
          <Route path="/who" element={<Who />} />
          <Route element={<RequireProfile />}>
            <Route path="/play/:levelId" element={<Play />} />
            <Route element={<Layout />}>
              <Route path="/map" element={<MapPage />} />
              <Route path="/world/:id/intro" element={<WorldIntro />} />
              <Route path="/quiz/:worldId" element={<Quiz />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/avatar" element={<AvatarPage />} />
              <Route path="/aquarium" element={<Aquarium />} />
              <Route path="/badges" element={<Badges />} />
              <Route path="/leaderboard" element={<Leaderboard />} />
              <Route path="/free-canvas" element={<FreeCanvas />} />
            </Route>
          </Route>
          <Route element={<Layout />}>
            <Route path="/teacher" element={<Teacher />} />
            <Route path="/teacher/plan/:worldId" element={<TeacherPlan />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/about" element={<About />} />
            <Route path="/brand" element={<Brand />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
      <TimeLimit />
    </>
  );
}
