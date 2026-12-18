import { useTranslation } from 'react-i18next';
import { EXPRESSIONS, POSES, Rako } from '../mascot';
import { SPECIES } from '../curriculum/fish';
import { Fish } from '../art/Fish';
import { RAKO as PALETTE } from '../mascot/palette';

export default function Brand() {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col gap-6">
      <h1 className="m-0">{t('brand.title')}</h1>
      <p className="m-0">{t('brand.rules')}</p>
      <section aria-labelledby="poses">
        <h2 id="poses">{t('brand.poses')}</h2>
        <ul className="m-0 flex list-none flex-wrap gap-3 p-0">
          {POSES.map((p) => (
            <li key={p} className="card text-center" data-pose={p}>
              <Rako pose={p} size={140} />
              <div className="text-sm font-semibold">{p}</div>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="expr">
        <h2 id="expr">{t('brand.expressions')}</h2>
        <ul className="m-0 flex list-none flex-wrap gap-3 p-0">
          {EXPRESSIONS.map((e) => (
            <li key={e} className="card text-center">
              <Rako expression={e} size={110} animated={false} />
              <div className="text-sm font-semibold">{e}</div>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="fish">
        <h2 id="fish">{t('brand.fish')}</h2>
        <ul className="m-0 flex list-none flex-wrap gap-3 p-0">
          {SPECIES.map((s) => (
            <li key={s} className="card text-center">
              <Fish species={s} variant={0} size={80} />
              <div className="text-sm">{t(`fish.species.${s}`)}</div>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="colors">
        <h2 id="colors">{t('brand.colors')}</h2>
        <ul className="m-0 flex list-none flex-wrap gap-3 p-0">
          {Object.entries(PALETTE).map(([k, v]) => (
            <li key={k} className="text-center text-xs">
              <span className="mb-1 block h-12 w-12 rounded-full" style={{ background: v }} />
              {k}
              <br />
              {v}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
