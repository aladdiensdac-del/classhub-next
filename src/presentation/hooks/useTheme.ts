'use client';

import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { ThemeMode } from '@/domain/entities/classHub';
import { LocalStorageThemeRepository } from '@/infrastructure/repositories/localStorageClassHubRepository';

const themeRepo = new LocalStorageThemeRepository();
const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

function getClientTheme(): ThemeMode {
  const saved = themeRepo.getTheme();
  if (saved) return saved;
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

function getServerTheme(): ThemeMode {
  return 'light';
}

const emptySubscribe = () => () => {};

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, getClientTheme, getServerTheme);
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const toggleTheme = useCallback(() => {
    const next: ThemeMode = getClientTheme() === 'light' ? 'dark' : 'light';
    themeRepo.setTheme(next);
    listeners.forEach((listener) => listener());
  }, []);

  return { theme, toggleTheme, mounted };
}
