import { createI18n } from 'vue-i18n';
import en from './en.json';
import hi from './hi.json';

const LOCALE_KEY = 'pfa_locale';

export function getInitialLocale() {
  try {
    const saved = localStorage.getItem(LOCALE_KEY);
    return saved === 'hi' ? 'hi' : 'en';
  } catch {
    return 'en';
  }
}

export const i18n = createI18n({
  legacy: false,
  locale: getInitialLocale(),
  fallbackLocale: 'en',
  messages: { en, hi },
});

/**
 * Persist and apply UI locale.
 * @param {'en'|'hi'} locale
 */
export function setLocale(locale) {
  const next = locale === 'hi' ? 'hi' : 'en';
  i18n.global.locale.value = next;
  try {
    localStorage.setItem(LOCALE_KEY, next);
  } catch {
    // Ignore storage errors in restricted environments
  }
}
