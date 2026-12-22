import { useEffect, useRef } from 'react';
import { useAuth } from '../../core/contexts/AuthContext';
import { useThemeContext } from '../../core/contexts/ThemeContext';
import { usePreferences } from '../hooks/usePreferences';

/**
 * PreferencesApplier — renderless component that syncs the authenticated user's
 * display preferences (theme, font size, animations) onto the document root so
 * they are honoured across every page, not just the settings screen.
 *
 * The settings page applies these optimistically when the user changes them;
 * this component reapplies them from the server once on app boot.
 */
const PreferencesApplier = () => {
  const { user } = useAuth();
  const { preferences, loading } = usePreferences();
  const { setMode } = useThemeContext();
  const appliedThemeFor = useRef<string | null>(null);

  useEffect(() => {
    if (!user || loading) return;
    const root = document.documentElement;
    root.setAttribute('data-font-size', preferences.display.fontSize);
    root.setAttribute('data-animations', preferences.display.showAnimations ? 'on' : 'off');
    // The database is the source of truth for the theme: re-apply the saved
    // mode once per user on load so a choice made on another device (or before
    // a cache clear) sticks. The ref guard stops a later preferences refresh
    // from overriding a toggle the user made mid-session.
    if (appliedThemeFor.current !== user.uid) {
      const saved: string = preferences.display.theme;
      if (saved === 'dark' || saved === 'light' || saved === 'system') {
        appliedThemeFor.current = user.uid;
        setMode(saved);
      }
    }
  }, [user, loading, preferences.display.fontSize, preferences.display.showAnimations, preferences.display.theme, setMode]);

  return null;
};

export default PreferencesApplier;
