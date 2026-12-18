import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ALL_FISH_IDS, fishInfo } from '../curriculum/fish';
import { useApp } from '../store/app';
import { Fish } from '../art/Fish';
import { DECOR_ITEMS, DecorArt } from '../art/Scenes';
import { BubbleRise } from '../art/Swarm';
import { Button } from '../ui/Button';
import { ShellIcon } from '../ui/Icons';

export default function Aquarium() {
  const { t } = useTranslation();
  const profile = useApp((s) => s.profile)!;
  const purchase = useApp((s) => s.purchase);
  const [name, setName] = useState<string | null>(null);
  const [msg, setMsg] = useState('');
  const owned = profile.fish;
  const decor = profile.decor;
  return (
    <div className="flex flex-col gap-5">
      <h1 className="m-0">{t('aquarium.title')}</h1>
      <p className="m-0 font-semibold" aria-live="polite">
        {name ?? t('aquarium.count', { n: owned.length, total: ALL_FISH_IDS.length })}
      </p>
      <div
        className="relative h-80 overflow-hidden rounded-[32px] shadow-[0_8px_0_0_var(--lagoon-200)]"
        style={{ background: 'linear-gradient(#D9F2FF,#5BB8F5)' }}
      >
        <BubbleRise count={10} />
        {owned.length === 0 && (
          <p className="absolute inset-0 grid place-items-center font-display text-xl font-bold">
            {t('aquarium.empty')}
          </p>
        )}
        {owned.slice(0, 40).map((id, i) => {
          const f = fishInfo(id);
          if (!f) return null;
          const label = t(`fish.species.${f.species}`);
          return (
            <button
              key={id}
              type="button"
              aria-label={label}
              onClick={() => setName(label)}
              className="absolute left-0 border-0 bg-transparent p-0"
              style={{
                top: `${((i * 37) % 70) + 4}%`,
                animation: `${i % 2 ? 'rk-drift-rev' : 'rk-drift'} ${26 + (i % 7) * 4}s linear ${-i * 3}s infinite`,
              }}
            >
              <Fish species={f.species} variant={f.variant} size={54 + (i % 3) * 10} />
            </button>
          );
        })}
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-around px-6">
          {decor.map((d) => (
            <DecorArt key={d} id={d} size={80} />
          ))}
        </div>
      </div>
      <section className="card">
        <h2 className="m-0 mb-3">{t('aquarium.shop')}</h2>
        <ul className="m-0 flex list-none flex-wrap gap-4 p-0">
          {DECOR_ITEMS.map((d) => {
            const has = decor.includes(d.id);
            return (
              <li key={d.id} className="tile flex flex-col items-center gap-1 p-3">
                <DecorArt id={d.id} size={64} />
                <span className="font-display font-semibold">{t(`decor.${d.id}`)}</span>
                {has ? (
                  <span className="chip">{t('avatarItems.owned')}</span>
                ) : (
                  <Button
                    tone="sun"
                    size="sm"
                    icon={<ShellIcon size={18} />}
                    onClick={async () => {
                      const r = await purchase('decor', d.id, d.price);
                      setMsg(r.ok ? '' : t('avatarItems.notEnough'));
                    }}
                  >
                    {d.price}
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
        {msg && (
          <p role="alert" className="m-0 mt-2 font-semibold" style={{ color: '#B8432F' }}>
            {msg}
          </p>
        )}
      </section>
    </div>
  );
}
