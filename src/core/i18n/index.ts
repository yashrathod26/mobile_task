import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { getJSON, setJSON, StorageKeys } from '@/core/storage/storage';
import en from '@/core/i18n/locales/en.json';
import hi from '@/core/i18n/locales/hi.json';

const savedLanguage = getJSON<string>(StorageKeys.LANGUAGE, 'en');

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    hi: { translation: hi },
  },
  lng: savedLanguage,
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

export function changeLanguage(lang: 'en' | 'hi') {
  i18n.changeLanguage(lang);
  setJSON(StorageKeys.LANGUAGE, lang);
}

export default i18n;
