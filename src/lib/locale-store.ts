import { useSyncExternalStore } from 'react';
import { applyDomI18n, type Locale } from './i18n';
import { EN_ENABLED } from './site-config';

export const LOCALE_STORAGE_KEY = 'hbw_lang';
export const LOCALE_EVENT = 'hbw:locale';

export const DEFAULT_LOCALE: Locale = 'cs';

/* Úložiště může být zakázané (přísné soukromí, některá vložená okna): čtení i zápis nesmí shodit
   načtení stránky, volba pak platí jen do zavření (audit Astra K-6, 2026-12-18). */
function storageGet(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function storageSet(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* volba se jen neuloží */
  }
}

function readStoredLocale(): Locale {
  if (typeof window === 'undefined') return DEFAULT_LOCALE;
  if (!EN_ENABLED) return DEFAULT_LOCALE;
  const stored = storageGet(LOCALE_STORAGE_KEY);
  if (stored === 'en' || stored === 'cs') return stored;
  return DEFAULT_LOCALE;
}

let snapshot = readStoredLocale();
const listeners = new Set<() => void>();

export function getLocale(): Locale {
  if (typeof window === 'undefined') return DEFAULT_LOCALE;
  return snapshot;
}

export function setLocale(locale: Locale): void {
  if (locale === snapshot) return;
  snapshot = locale;
  storageSet(LOCALE_STORAGE_KEY, locale);
  document.documentElement.lang = locale;
  window.dispatchEvent(new CustomEvent(LOCALE_EVENT, { detail: locale }));
  applyDomI18n(locale);
  listeners.forEach((fn) => fn());
}

export function subscribeLocale(onStoreChange: () => void): () => void {
  listeners.add(onStoreChange);
  const onWindow = (e: Event) => {
    const next = (e as CustomEvent<Locale>).detail;
    if (next === 'en' || next === 'cs') snapshot = next;
    onStoreChange();
  };
  window.addEventListener(LOCALE_EVENT, onWindow);
  return () => {
    listeners.delete(onStoreChange);
    window.removeEventListener(LOCALE_EVENT, onWindow);
  };
}

export function useLocale(): Locale {
  return useSyncExternalStore(subscribeLocale, getLocale, () => DEFAULT_LOCALE);
}

export function initLocaleFromStorage(): void {
  snapshot = readStoredLocale();
  document.documentElement.lang = snapshot;
}
