import { useTranslation } from 'react-i18next';
import { Rako } from '../mascot';
import { LinkButton } from '../ui/Button';

export default function NotFound() {
  const { t } = useTranslation();
  return (
    <div className="grid place-items-center gap-4 py-10 text-center">
      <Rako pose="peek" expression="curious" size={200} />
      <h1>{t('notFound.title')}</h1>
      <LinkButton to="/" size="lg">
        {t('notFound.back')}
      </LinkButton>
    </div>
  );
}
