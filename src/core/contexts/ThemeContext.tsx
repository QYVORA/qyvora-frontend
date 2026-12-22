import { createContext, useContext, useEffect, useState, useCallback, useMemo, useRef } from 'react';

type Theme = 'dark' | 'light';
type ThemeMode = 'dark' | 'light' | 'system';

interface ThemeContextType {
  /** The resolved theme actually applied to the document ('dark' | 'light'). */
  theme: Theme;
  /** The user's chosen mode — 'system' tracks the OS preference live. */
  mode: ThemeMode;
  toggleTheme: () => void;
  setMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const THEME_STORAGE_KEY = 'qyvora_theme';

/**
 * Light theme ships alongside dark. The light ramp lives in styles/index.css
 * ([data-theme="light"]) and the resolved mode is persisted to localStorage
 * for first paint and to the user's preferences in the database, which
 * PreferencesApplier re-applies on load.
 *
 * NOTE: mirrored by value in public/theme-init.js (search LIGHT_THEME_ENABLED),
 * which cannot import this module. Keep both in sync.
 */
export const LIGHT_THEME_ENABLED = Boolean(true);

function getSystemTheme(): Theme {
  if (typeof window !== 'undefined' && 'matchMedia' in window) {
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }
  return 'dark';
}

function readStoredMode(): ThemeMode | null {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'light' || stored === 'dark' || stored === 'system') return stored;
  } catch {}
  return null;
}

function getInitialMode(): ThemeMode {
  // No stored choice → dark, the product default and the database default.
  // A stored 'system' re-enters device tracking; 'light'/'dark' are pinned.
  if (!LIGHT_THEME_ENABLED) return 'dark';
  return readStoredMode() ?? 'dark';
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setModeState] = useState<ThemeMode>(getInitialMode);
  const [systemTheme, setSystemTheme] = useState<Theme>(getSystemTheme);
  // The last explicit dark/light choice; used by toggleTheme to flip from a
  // system-derived theme.
  const pinnedRef = useRef<Theme>('dark');

  const theme: Theme = LIGHT_THEME_ENABLED
    ? (mode === 'system' ? systemTheme : mode)
    : 'dark';

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
    }
    try { localStorage.setItem(THEME_STORAGE_KEY, LIGHT_THEME_ENABLED ? mode : 'dark'); } catch {}
  }, [theme, mode]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    const handler = (e: MediaQueryListEvent) => setSystemTheme(e.matches ? 'light' : 'dark');
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const setMode = useCallback((m: ThemeMode) => {
    // Dark is the only shipped theme; refuse a light request rather than
    // resolving one behind the scenes.
    if (!LIGHT_THEME_ENABLED && m !== 'dark') return;
    setModeState(m);
    if (m !== 'system') pinnedRef.current = m;
  }, []);

  const toggleTheme = useCallback(() => {
    if (!LIGHT_THEME_ENABLED) {
      setModeState('dark');
      return;
    }
    const base = mode === 'system' ? systemTheme : mode;
    const next: Theme = base === 'dark' ? 'light' : 'dark';
    pinnedRef.current = next;
    setModeState(next);
  }, [mode, systemTheme]);

  const value = useMemo(() => ({ theme, mode, toggleTheme, setMode }), [theme, mode, toggleTheme, setMode]);

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useThemeContext = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    return { theme: 'dark' as Theme, mode: 'system' as ThemeMode, toggleTheme: () => {}, setMode: (_: ThemeMode) => {} };
  }
  return ctx;
};