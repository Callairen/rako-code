import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useApp } from '../store/app';
import {
  Avatar,
  BASES,
  BG_COLORS,
  COLOR_PALETTES,
  ITEM_BY_ID,
  bgId,
  colorId,
  isOwned,
  itemsOf,
  type Slot,
} from '../avatar';
import type { AvatarConfig } from '../progression';
import { Button } from '../ui/Button';
import { ShellIcon } from '../ui/Icons';

type Sel = 'base' | 'face' | Slot;
const TABS: Sel[] = ['base', 'face', 'color', 'hat', 'goggles', 'accessory', 'bg'];

export default function AvatarPage() {
  const { t } = useTranslation();
  const profile = useApp((s) => s.profile)!;
  const update = useApp((s) => s.updateProfile);
  const purchase = useApp((s) => s.purchase);
  const [tab, setTab] = useState<Sel>('hat');
  const [msg, setMsg] = useState('');
  const a = profile.avatar;
  const set = (patch: Partial<AvatarConfig>) =>
    void update((p) => ({ ...p, avatar: { ...p.avatar, ...patch } }));

  const pick = async (id: string, apply: () => void) => {
    const item = ITEM_BY_ID[id];
    if (isOwned(profile, id)) return apply();
    if (!item) return;
    const r = await purchase('owned', id, item.price, item.freeAtLevel || undefined);
    if (r.ok) {
      setMsg('');
      apply();
    } else
      setMsg(
        r.reason === 'poor'
          ? t('avatarItems.notEnough')
          : t('avatarItems.needLevel', { n: item.freeAtLevel }),
      );
  };
  const label = (id: string) => t(`avatarItems.${id}`);
  const slotItems = (slot: 'hat' | 'goggles' | 'accessory') => (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <button
        type="button"
        className={`tile p-3 font-semibold ${a[slot] === null ? 'ring-4 ring-primary-500' : ''}`}
        onClick={() => set({ [slot]: null })}
      >
        {t('avatarItems.none')}
      </button>
      {itemsOf(slot).map((it) => {
        const owned = isOwned(profile, it.id);
        return (
          <button
            key={it.id}
            type="button"
            className={`tile flex flex-col items-center gap-1 p-2 ${a[slot] === it.id ? 'ring-4 ring-primary-500' : ''}`}
            onClick={() => void pick(it.id, () => set({ [slot]: it.id }))}
          >
            <Avatar config={{ ...a, [slot]: it.id }} size={64} bare />
            <span className="text-sm font-semibold">{label(it.id)}</span>
            {owned ? (
              <span className="chip !min-h-0 !py-0 text-xs">{t('avatarItems.owned')}</span>
            ) : it.price > 0 ? (
              <span className="chip !min-h-0 !py-0 text-xs">
                <ShellIcon size={14} />
                {it.price}
              </span>
            ) : (
              <span className="chip !min-h-0 !py-0 text-xs">
                {t('avatarItems.needLevel', { n: it.freeAtLevel })}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
  return (
    <div className="grid gap-6 md:grid-cols-[260px_1fr]">
      <div className="card flex flex-col items-center gap-3 self-start">
        <Avatar config={a} size={200} title={profile.name} />
        <p className="m-0 font-display text-xl font-bold">{profile.name}</p>
        <p className="m-0 flex items-center gap-1 font-semibold">
          <ShellIcon size={20} />
          {profile.shells}
        </p>
      </div>
      <div className="flex flex-col gap-4">
        <h1 className="m-0">{t('nav.avatar')}</h1>
        <div role="tablist" className="flex flex-wrap gap-2">
          {TABS.map((s) => (
            <button
              key={s}
              role="tab"
              aria-selected={tab === s}
              type="button"
              className={`pebble pebble-sm ${tab === s ? '' : 'pebble-soft'}`}
              onClick={() => setTab(s)}
            >
              {t(`avatarItems.slots.${s}`)}
            </button>
          ))}
        </div>
        <div className="card" role="tabpanel">
          {tab === 'base' && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {BASES.map((b) => (
                <button
                  key={b}
                  type="button"
                  className={`tile flex flex-col items-center p-2 ${a.base === b ? 'ring-4 ring-primary-500' : ''}`}
                  onClick={() => set({ base: b })}
                >
                  <Avatar config={{ ...a, base: b }} size={72} bare />
                  <span className="text-sm font-semibold">{t(`avatarItems.bases.${b}`)}</span>
                </button>
              ))}
            </div>
          )}
          {tab === 'face' && (
            <div className="flex gap-3">
              {[0, 1, 2, 3].map((f) => (
                <button
                  key={f}
                  type="button"
                  aria-label={`${t('avatarItems.slots.face')} ${f + 1}`}
                  className={`tile p-2 ${a.face === f ? 'ring-4 ring-primary-500' : ''}`}
                  onClick={() => set({ face: f })}
                >
                  <Avatar config={{ ...a, face: f }} size={72} bare />
                </button>
              ))}
            </div>
          )}
          {tab === 'color' && (
            <div className="flex flex-wrap gap-3">
              {COLOR_PALETTES.map((c, i) => {
                const id = colorId(i);
                return (
                  <button
                    key={id}
                    type="button"
                    aria-label={`${t('avatarItems.slots.color')} ${i + 1}`}
                    className={`h-14 w-14 rounded-full border-0 ${a.color === i ? 'ring-4 ring-primary-500' : ''}`}
                    style={{ background: c.main }}
                    onClick={() => void pick(id, () => set({ color: i }))}
                  >
                    {isOwned(profile, id) ? '' : <ShellIcon size={18} />}
                  </button>
                );
              })}
            </div>
          )}
          {tab === 'bg' && (
            <div className="flex flex-wrap gap-3">
              {BG_COLORS.map((c, i) => {
                const id = bgId(i);
                return (
                  <button
                    key={id}
                    type="button"
                    aria-label={`${t('avatarItems.slots.bg')} ${i + 1}`}
                    className={`h-14 w-14 rounded-full border-0 ${a.bg === i ? 'ring-4 ring-primary-500' : ''}`}
                    style={{ background: c }}
                    onClick={() => void pick(id, () => set({ bg: i }))}
                  >
                    {isOwned(profile, id) ? '' : <ShellIcon size={18} />}
                  </button>
                );
              })}
            </div>
          )}
          {(tab === 'hat' || tab === 'goggles' || tab === 'accessory') && slotItems(tab)}
        </div>
        {msg && (
          <p role="alert" className="m-0 font-semibold" style={{ color: '#B8432F' }}>
            {msg}
          </p>
        )}
        <Button tone="soft" size="sm" className="self-start" onClick={() => setMsg('')}>
          {t('common.ok')}
        </Button>
      </div>
    </div>
  );
}
