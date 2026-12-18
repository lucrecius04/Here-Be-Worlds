import { useSyncExternalStore } from 'react';

export const THEME_STORAGE_KEY = 'hbw_theme';
export const THEME_EVENT = 'hbw:theme';

export type Theme = 'light' | 'dark';

export const DEFAULT_THEME: Theme = 'dark';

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

/** Uložená volba čtenáře; bez ní systémové nastavení (prefers-color-scheme). */
function readStoredTheme(): Theme {
  if (typeof window === 'undefined') return DEFAULT_THEME;
  const stored = storageGet(THEME_STORAGE_KEY);
  if (stored === 'light' || stored === 'dark') return stored;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyTheme(theme: Theme): void {
  document.documentElement.setAttribute('data-theme', theme);
}

let snapshot = readStoredTheme();
const listeners = new Set<() => void>();

export function getTheme(): Theme {
  if (typeof window === 'undefined') return DEFAULT_THEME;
  snapshot = readStoredTheme();
  return snapshot;
}

export function setTheme(theme: Theme): void {
  if (theme === snapshot) return;
  snapshot = theme;
  storageSet(THEME_STORAGE_KEY, theme);
  applyTheme(theme);
  window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: theme }));
  listeners.forEach((fn) => fn());
}

export function subscribeTheme(onStoreChange: () => void): () => void {
  listeners.add(onStoreChange);
  const onWindow = (e: Event) => {
    const next = (e as CustomEvent<Theme>).detail;
    if (next === 'light' || next === 'dark') snapshot = next;
    onStoreChange();
  };
  window.addEventListener(THEME_EVENT, onWindow);
  return () => {
    listeners.delete(onStoreChange);
    window.removeEventListener(THEME_EVENT, onWindow);
  };
}

export function useTheme(): Theme {
  return useSyncExternalStore(subscribeTheme, getTheme, () => DEFAULT_THEME);
}

export function initThemeFromStorage(): void {
  snapshot = readStoredTheme();
  applyTheme(snapshot);
}
