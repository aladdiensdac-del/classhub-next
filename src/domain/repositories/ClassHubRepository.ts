import { ClassHubState, Locale, ThemeMode } from '@/domain/entities/classHub';

export interface IClassHubRepository {
  loadState(): ClassHubState | null;
  saveState(state: ClassHubState): void;
  clearState(): void;
}

export interface IThemeRepository {
  getTheme(): ThemeMode | null;
  setTheme(mode: ThemeMode): void;
}

export interface ILanguageRepository {
  getLocale(): Locale | null;
  setLocale(locale: Locale): void;
}

export interface IProfilePhotoRepository {
  getPhoto(email: string): string | null;
  /** Returns false when the photo could not be stored (e.g. quota exceeded). */
  setPhoto(email: string, dataUrl: string): boolean;
  removePhoto(email: string): void;
}
