import { useTranslation } from 'react-i18next';
import { useApp } from '../store/app';
import { Button } from '../ui/Button';
import { speechSupported } from '../audio/sfx';

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex min-h-12 cursor-pointer items-center justify-between gap-4 font-display font-semibold">
      {label}
      <input
        type="checkbox"
        role="switch"
        className="h-7 w-12 accent-[var(--primary-600)]"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
    </label>
  );
}

export default function Settings() {
  const { t } = useTranslation();
  const s = useApp((x) => x.settings);
  const set = useApp((x) => x.setSettings);
  const storage = useApp((x) => x.storage);
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-4">
      <h1 className="m-0">{t('settings.title')}</h1>
      <section className="card flex flex-col gap-2">
        <div className="flex items-center justify-between gap-4 font-display font-semibold">
          <span id="lang-l">{t('settings.language')}</span>
          <div role="radiogroup" aria-labelledby="lang-l" className="flex gap-2">
            {(['id', 'en'] as const).map((l) => (
              <button
                key={l}
                role="radio"
                aria-checked={s.lang === l}
                type="button"
                className={`pebble pebble-sm ${s.lang === l ? '' : 'pebble-soft'}`}
                onClick={() => void set({ lang: l })}
              >
                {l === 'id' ? 'Indonesia' : 'English'}
              </button>
            ))}
          </div>
        </div>
        <Toggle label={t('settings.sound')} checked={s.sfx} onChange={(v) => void set({ sfx: v })} />
        <Toggle label={t('settings.music')} checked={s.music} onChange={(v) => void set({ music: v })} />
        {speechSupported() && (
          <Toggle label={t('settings.speech')} checked={s.speech} onChange={(v) => void set({ speech: v })} />
        )}
        <Toggle
          label={t('settings.reduceMotion')}
          checked={s.reduceMotion}
          onChange={(v) => void set({ reduceMotion: v })}
        />
        <Toggle
          label={t('settings.textSize')}
          checked={s.largeText}
          onChange={(v) => void set({ largeText: v })}
        />
        <Toggle
          label={t('settings.highContrast')}
          checked={s.highContrast}
          onChange={(v) => void set({ highContrast: v })}
        />
      </section>
      <section className="card">
        <h2 className="m-0 text-xl">{t('settings.storage')}</h2>
        <p className="m-0" role="status">
          {storage === 'ok'
            ? 'OK'
            : storage === 'full'
              ? t('settings.storageFull')
              : t('settings.storageUnavailable')}
        </p>
        <Button
          tone="coral"
          size="sm"
          className="mt-3"
          onClick={async () => {
            if (confirm(t('settings.reset') + '?')) {
              localStorage.clear();
              indexedDB.deleteDatabase('rako-code');
              location.reload();
            }
          }}
        >
          {t('settings.reset')}
        </Button>
      </section>
    </div>
  );
}
