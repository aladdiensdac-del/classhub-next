import { ClassHubState, ThemeMode } from '@/domain/entities/classHub';

export interface IClassHubRepository {
  loadState(): ClassHubState | null;
  saveState(state: ClassHubState): void;
  clearState(): void;
}

export interface IThemeRepository {
  getTheme(): ThemeMode | null;
  setTheme(mode: ThemeMode): void;
}
