import { Injectable, signal } from '@angular/core';

type Theme = 'light' | 'dark';

const THEME_STORAGE_KEY = 'comfortel-theme';
const DARK_CLASS = 'app-dark';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly isDark = signal(this.initialIsDark());

  constructor() {
    this.applyTheme(this.isDark());
  }

  toggle(): void {
    const nextIsDark = !this.isDark();

    this.isDark.set(nextIsDark);
    this.persistTheme(nextIsDark ? 'dark' : 'light');
    this.applyTheme(nextIsDark);
  }

  private initialIsDark(): boolean {
    const storedTheme = this.storedTheme();

    if (storedTheme) {
      return storedTheme === 'dark';
    }

    return this.systemPrefersDark();
  }

  private storedTheme(): Theme | null {
    try {
      const value = localStorage.getItem(THEME_STORAGE_KEY);

      return value === 'dark' || value === 'light' ? value : null;
    } catch {
      return null;
    }
  }

  private persistTheme(theme: Theme): void {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      return;
    }
  }

  private systemPrefersDark(): boolean {
    return (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
    );
  }

  private applyTheme(isDark: boolean): void {
    if (typeof document === 'undefined') {
      return;
    }

    document.documentElement.classList.toggle(DARK_CLASS, isDark);
  }
}
