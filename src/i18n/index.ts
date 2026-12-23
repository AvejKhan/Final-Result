import en from './en.json';
import hi from './hi.json';
import mr from './mr.json';
import type { Language } from '../types';

export const TRANSLATIONS: Record<Language, typeof en> = {
  en,
  mr,
  hi,
};

export const LANGUAGE_LABELS: Record<Language, string> = {
  en: 'English',
  mr: 'मराठी',
  hi: 'हिंदी',
};

export function translate(
  lang: Language,
  path: string,
  params?: Record<string, string | number>
): string {
  const dict = TRANSLATIONS[lang] ?? TRANSLATIONS.en;
  const keys = path.split('.');
  let current: unknown = dict;

  for (const key of keys) {
    if (current && typeof current === 'object' && key in current) {
      current = (current as Record<string, unknown>)[key];
    } else {
      current = undefined;
      break;
    }
  }

  let result = typeof current === 'string' ? current : path;
  if (typeof current !== 'string') {
    // Fallback to English
    let enCurr: unknown = TRANSLATIONS.en;
    for (const key of keys) {
      if (enCurr && typeof enCurr === 'object' && key in enCurr) {
        enCurr = (enCurr as Record<string, unknown>)[key];
      } else {
        enCurr = undefined;
        break;
      }
    }
    if (typeof enCurr === 'string') result = enCurr;
  }

  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      result = result.replaceAll(`{${k}}`, String(v));
    });
  }

  return result;
}
