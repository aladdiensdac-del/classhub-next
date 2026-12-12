import { ClassHubState, ThemeMode } from '@/domain/entities/classHub';
import { IClassHubRepository, IThemeRepository } from '@/domain/repositories/ClassHubRepository';

const STATE_KEY = 'classhub_xi_ipa_state_v2';
const THEME_KEY = 'classhub_xi_ipa_theme_v1';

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
