import { useTranslation } from 'react-i18next';
import { useApp } from '../store/app';
import { Avatar } from '../avatar';
import { levelFromXp } from '../progression';

/** Local-only class ranking by XP (all profiles on this device). Teachers can switch it off. */
export default function Leaderboard() {
  const { t } = useTranslation();
  const profiles = useApp((s) => s.profiles);
  const me = useApp((s) => s.profile);
  const enabled = useApp((s) => s.settings.leaderboard);
  if (!enabled) return <p className="card">{t('leaderboard.hidden')}</p>;
  const sorted = [...profiles].sort((a, b) => b.xp - a.xp);
  return (
    <div className="flex flex-col gap-4">
      <h1 className="m-0">{t('leaderboard.title')}</h1>
      {sorted.length === 0 ? (
        <p>{t('leaderboard.empty')}</p>
      ) : (
        <ol className="m-0 flex list-none flex-col gap-3 p-0">
          {sorted.map((p, i) => (
            <li key={p.id} className={`card flex items-center gap-4 ${p.id === me?.id ? '!bg-sky-100' : ''}`}>
              <span className="w-8 text-center font-display text-2xl font-bold">{i + 1}</span>
              <Avatar config={p.avatar} size={52} />
              <span className="flex-1 font-display text-lg font-bold">
                {p.name}
                {p.id === me?.id ? ` (${t('leaderboard.you')})` : ''}
              </span>
              <span className="chip">Lv {levelFromXp(p.xp)}</span>
              <span className="font-display font-bold">{p.xp} XP</span>
            </li>
          ))}
        </ol>
      )}
      <p className="m-0 text-sm">{t('leaderboard.note')}</p>
    </div>
  );
}
