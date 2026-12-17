export type ThemePreference = 'light' | 'dark' | 'system';

const THEME_KEY = 'frm.theme';

export function readThemePreference(): ThemePreference {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === 'light' || stored === 'dark' || stored === 'system') return stored;
  } catch {
    // localStorage pode estar indisponível em alguns contextos
  }
  return 'system';
}

export function storeThemePreference(preference: ThemePreference): void {
  try {
    localStorage.setItem(THEME_KEY, preference);
  } catch {
    // preferência não persistida, mas aplicada nesta sessão
  }
}

export function prefersDarkSystem(): boolean {
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}
