import { ClassHubState, Locale, ThemeMode } from '@/domain/entities/classHub';
import {
  IClassHubRepository,
  ILanguageRepository,
  IProfilePhotoRepository,
  IThemeRepository,
} from '@/domain/repositories/ClassHubRepository';

const STATE_KEY = 'classhub_xi_ipa_state_v2';
const THEME_KEY = 'classhub_xi_ipa_theme_v1';
const LANG_KEY = 'classhub_xi_ipa_lang_v1';
const PHOTO_KEY_PREFIX = 'classhub_xi_ipa_photo_v1:';

export class LocalStorageClassHubRepository implements IClassHubRepository {
  loadState(): ClassHubState | null {
    if (typeof window === 'undefined') return null;
    try {
      const raw = window.localStorage.getItem(STATE_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as ClassHubState;
    } catch {
      return null;
    }
  }

  saveState(state: ClassHubState): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(STATE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }

  clearState(): void {
    if (typeof window === 'undefined') return;
    window.localStorage.removeItem(STATE_KEY);
  }
}

export class LocalStorageThemeRepository implements IThemeRepository {
  getTheme(): ThemeMode | null {
    if (typeof window === 'undefined') return null;
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
    return null;
  }

  setTheme(mode: ThemeMode): void {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(THEME_KEY, mode);
  }
}

export class LocalStorageLanguageRepository implements ILanguageRepository {
  getLocale(): Locale | null {
    if (typeof window === 'undefined') return null;
    const saved = window.localStorage.getItem(LANG_KEY);
    if (saved === 'id' || saved === 'en') return saved;
    return null;
  }

  setLocale(locale: Locale): void {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(LANG_KEY, locale);
  }
}

function photoKey(email: string): string {
  return PHOTO_KEY_PREFIX + email.trim().toLowerCase();
}

export class LocalStorageProfilePhotoRepository implements IProfilePhotoRepository {
  getPhoto(email: string): string | null {
    if (typeof window === 'undefined') return null;
    try {
      return window.localStorage.getItem(photoKey(email));
    } catch {
      return null;
    }
  }

  setPhoto(email: string, dataUrl: string): boolean {
    if (typeof window === 'undefined') return false;
    try {
      window.localStorage.setItem(photoKey(email), dataUrl);
      return true;
    } catch {
      return false;
    }
  }

  removePhoto(email: string): void {
    if (typeof window === 'undefined') return;
    window.localStorage.removeItem(photoKey(email));
  }
}
