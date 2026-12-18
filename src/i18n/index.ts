import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { id } from './id';
import { en } from './en';
import { levelsId } from './content/levels.id';
import { levelsEn } from './content/levels.en';

export type Lang = 'id' | 'en';

void i18n.use(initReactI18next).init({
  resources: {
    id: { translation: { ...id, level: levelsId.level, world: levelsId.world } },
    en: { translation: { ...en, level: levelsEn.level, world: levelsEn.world } },
  },
  lng: 'id',
  fallbackLng: 'id',
  interpolation: { escapeValue: false },
  returnNull: false,
});

export function setLanguage(lang: Lang) {
  void i18n.changeLanguage(lang);
  if (typeof document !== 'undefined') document.documentElement.lang = lang;
}
export default i18n;
