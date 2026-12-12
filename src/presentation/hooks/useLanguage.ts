'use client';

import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { Locale } from '@/domain/entities/classHub';
import { LocalStorageLanguageRepository } from '@/infrastructure/repositories/localStorageClassHubRepository';

const languageRepo = new LocalStorageLanguageRepository();
const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

function getClientLocale(): Locale {
  return languageRepo.getLocale() ?? 'id';
}

function getServerLocale(): Locale {
  return 'id';
}

export function useLanguage() {
  const locale = useSyncExternalStore(subscribe, getClientLocale, getServerLocale);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    languageRepo.setLocale(next);
    listeners.forEach((listener) => listener());
  }, []);

  return { locale, setLocale };
}
