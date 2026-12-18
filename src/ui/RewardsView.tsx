import { useTranslation } from 'react-i18next';
import type { Reward } from '../progression';
import { BADGE_BY_ID } from '../progression';
import { MISSION_BY_ID } from '../progression/missions';
import { fishInfo } from '../curriculum/fish';
import { Fish } from '../art/Fish';
import { CrownIcon, ShellIcon, StarIcon, WaveIcon, XpIcon } from './Icons';

/** One row per reward earned for a finished level, quiz, or mission. */
export function RewardsView({ rewards }: { rewards: Reward[] }) {
  const { t } = useTranslation();
  return (
    <ul className="m-0 flex list-none flex-wrap justify-center gap-2 p-0" aria-live="polite">
      {rewards.map((r, i) => {
        let icon = <XpIcon size={22} />;
        let label = '';
        switch (r.type) {
          case 'xp':
            label = t('rewards.xp', { n: r.amount });
            break;
          case 'shells':
            icon = <ShellIcon size={22} />;
            label = t('rewards.shells', { n: r.amount });
            break;
          case 'stars':
            icon = <StarIcon size={22} />;
            label = t('rewards.stars', { n: r.stars - r.previous });
            break;
          case 'crown':
            icon = <CrownIcon size={22} />;
            label = t('map.hard');
            break;
          case 'fish': {
            const f = fishInfo(r.id);
            icon = f ? <Fish species={f.species} variant={f.variant} size={34} /> : icon;
            label = t('rewards.fish', { name: f ? t(`fish.species.${f.species}`) : r.id });
            break;
          }
          case 'levelUp':
            label = t('rewards.levelUpTo', { n: r.level });
            break;
          case 'badge':
            icon = <CrownIcon size={22} />;
            label = t('rewards.badge', { name: BADGE_BY_ID[r.id] ? t(`badges.${r.id}.0`) : r.id });
            break;
          case 'streak':
            icon = <WaveIcon size={22} />;
            label = t('streak.days', { n: r.count });
            break;
          case 'floatUsed':
            icon = <WaveIcon size={22} />;
            label = t('streak.saved');
            break;
          case 'goalMet':
            icon = <WaveIcon size={22} />;
            label = t('streak.goalMet');
            break;
          case 'mission':
            label = t('rewards.mission', { name: MISSION_BY_ID[r.id] ? t(`missions.${r.id}`) : r.id });
            break;
        }
        return (
          <li key={i} className="chip pop-in" style={{ animationDelay: `${i * 90}ms` }}>
            {icon}
            <span>{label}</span>
          </li>
        );
      })}
    </ul>
  );
}
