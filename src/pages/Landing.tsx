import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { motion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { Rako } from '../mascot';
import { Waves } from '../art/Waves';
import { WorldScene, SCENE_THEMES } from '../art/Scenes';
import { FishSwarm, BubbleRise } from '../art/Swarm';
import { Fish } from '../art/Fish';
import { SPECIES } from '../curriculum/fish';
import { Avatar } from '../avatar';
import { DEFAULT_AVATAR } from '../progression';
import { LinkButton } from '../ui/Button';
import { WaveIcon, StarIcon, ShellIcon } from '../ui/Icons';
import { useApp } from '../store/app';
import { setLanguage } from '../i18n';

function Section({
  id,
  title,
  sub,
  children,
  tone = 'bg-white',
}: {
  id: string;
  title: string;
  sub: string;
  children?: React.ReactNode;
  tone?: string;
}) {
  return (
    <motion.section
      id={id}
      className={`${tone} px-4 py-14`}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5 }}
    >
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-4 text-center">
        <h2 className="m-0 text-3xl sm:text-4xl">{title}</h2>
        <p className="m-0 max-w-xl text-lg">{sub}</p>
        {children}
      </div>
    </motion.section>
  );
}

/** Loads the Blockly demo only when it scrolls near the viewport, keeping the first paint light. */
const TryDemo = lazy(() => import('./TryDemo'));
function LazyDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) return setShow(true);
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setShow(true), io.disconnect()), {
      rootMargin: '0px',
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className="min-h-[420px] w-full">
      {show && (
        <Suspense fallback={null}>
          <TryDemo />
        </Suspense>
      )}
    </div>
  );
}

/** Poster-style landing page: 11 sections, each a short scroll beat. */
export default function Landing() {
  const { t, i18n } = useTranslation();
  const profile = useApp((s) => s.profile);
  const faq = t('landing.faq', { returnObjects: true }) as string[][];
  return (
    <div>
      <a className="skip-link" href="#main">
        {t('nav.skipToContent')}
      </a>
      <header className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-4 py-3">
        <span className="font-display text-xl font-bold text-white">{t('app.name')}</span>
        <div className="flex gap-2">
          <button
            type="button"
            className="pebble pebble-soft pebble-sm"
            onClick={() => {
              const l = i18n.language === 'id' ? 'en' : 'id';
              setLanguage(l);
              void useApp.getState().setSettings({ lang: l });
            }}
            aria-label={t('settings.language')}
          >
            {i18n.language === 'id' ? 'EN' : 'ID'}
          </button>
          <Link to="/about" className="pebble pebble-soft pebble-sm no-underline">
            {t('nav.about')}
          </Link>
        </div>
      </header>
      <main id="main">
        {/* 1 Hero */}
        <section
          className="relative overflow-hidden text-white"
          style={{ background: 'linear-gradient(#2EA8F0,#145FA8)' }}
        >
          <FishSwarm count={7} maxHeight={70} />
          <BubbleRise count={12} />
          <div className="relative mx-auto flex max-w-5xl flex-col items-center gap-5 px-4 pb-28 pt-24 text-center">
            <Rako pose="wave" expression="excited" size={230} />
            <h1 className="m-0 text-4xl sm:text-6xl" style={{ color: '#fff' }}>
              {t('landing.heroTitle')}
            </h1>
            <p className="m-0 max-w-xl text-xl">{t('landing.heroSub')}</p>
            <div className="flex flex-wrap justify-center gap-3">
              <LinkButton to={profile ? '/map' : '/start'} tone="sun" size="lg">
                {profile ? t('map.continue') : t('onboarding.startCta')}
              </LinkButton>
              <LinkButton to="/who" tone="soft" size="lg">
                {t('onboarding.haveCode')}
              </LinkButton>
            </div>
          </div>
          <Waves top="#2EA8F0" bottom="#FFFFFF" className="absolute inset-x-0 bottom-0 block h-20 w-full" />
        </section>
        {/* 2 Try it */}
        <Section id="try" title={t('landing.s2.title')} sub={t('landing.s2.sub')}>
          <LazyDemo />
        </Section>
        {/* 3 Worlds */}
        <Section id="worlds" title={t('landing.s3.title')} sub={t('landing.s3.sub')} tone="bg-sky-100">
          <ul className="m-0 grid w-full list-none grid-cols-2 gap-3 p-0 md:grid-cols-3">
            {SCENE_THEMES.map((_, i) => (
              <li
                key={i}
                className="relative h-36 overflow-hidden rounded-[24px] text-left shadow-[0_6px_0_0_var(--lagoon-300)]"
              >
                <WorldScene world={i + 1} className="absolute inset-0 h-full w-full" />
                <span className="absolute bottom-2 left-3 rounded-full bg-white/85 px-3 py-1 font-display font-bold">
                  {i + 1}. {t(`worlds.${i + 1}.name`)}
                </span>
              </li>
            ))}
          </ul>
        </Section>
        {/* 4 Fish */}
        <Section id="fish" title={t('landing.s4.title')} sub={t('landing.s4.sub')}>
          <div className="flex flex-wrap justify-center gap-4">
            {SPECIES.map((s, i) => (
              <Fish key={s} species={s} variant={i % 5} size={72} />
            ))}
          </div>
        </Section>
        {/* 5 Avatar */}
        <Section id="avatar" title={t('landing.s5.title')} sub={t('landing.s5.sub')} tone="bg-sky-100">
          <div className="flex flex-wrap justify-center gap-4">
            {(['otter', 'seal', 'penguin', 'cat'] as const).map((b, i) => (
              <Avatar
                key={b}
                config={{
                  ...DEFAULT_AVATAR,
                  base: b,
                  color: i,
                  hat: ['hat-cap', 'hat-beanie', 'hat-crown', 'hat-flower'][i],
                  goggles: i % 2 ? 'goggles-round' : null,
                  bg: i,
                }}
                size={120}
              />
            ))}
          </div>
        </Section>
        {/* 6 Streak */}
        <Section id="streak" title={t('landing.s6.title')} sub={t('landing.s6.sub')}>
          <div className="flex items-center gap-6">
            <WaveIcon size={72} />
            <StarIcon size={72} />
            <ShellIcon size={72} />
          </div>
        </Section>
        {/* 7 Teachers */}
        <Section id="teachers" title={t('landing.s7.title')} sub={t('landing.s7.sub')} tone="bg-sky-100">
          <LinkButton to="/teacher" tone="deep">
            {t('nav.teacher')}
          </LinkButton>
        </Section>
        {/* 8 Offline */}
        <Section id="offline" title={t('landing.s8.title')} sub={t('landing.s8.sub')}>
          <Rako pose="sleep" size={140} />
        </Section>
        {/* 9 Open */}
        <Section id="open" title={t('landing.s9.title')} sub={t('landing.s9.sub')} tone="bg-sky-100" />
        {/* 10 CTA */}
        <Section id="cta" title={t('landing.s10.title')} sub={t('landing.s10.sub')}>
          <Rako pose="cheer" size={170} />
          <LinkButton to={profile ? '/map' : '/start'} tone="mint" size="lg">
            {t('onboarding.startCta')}
          </LinkButton>
        </Section>
        {/* 11 FAQ + footer */}
        <section id="faq" className="bg-lagoon-200 px-4 py-12">
          <div className="mx-auto max-w-2xl">
            <h2 className="mt-0">{t('landing.faqTitle')}</h2>
            {faq.map(([q, a]) => (
              <details key={q} className="card mb-3">
                <summary className="cursor-pointer font-display font-bold">{q}</summary>
                <p className="mb-0">{a}</p>
              </details>
            ))}
            <p className="text-center text-sm">
              {t('landing.footer')} ·{' '}
              <Link to="/brand" className="underline">
                {t('nav.brand')}
              </Link>{' '}
              ·{' '}
              <Link to="/settings" className="underline">
                {t('nav.settings')}
              </Link>
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
