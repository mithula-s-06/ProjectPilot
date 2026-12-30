import React, { createContext, useState, useEffect, useCallback } from 'react';
import { api } from '../utils/api';
import { PREFERENCES_UPDATED_EVENT, normalizeThemeValue, isAdminUser } from '../utils/preferences';

export const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    // 1. Check if there's a user override preference
    const userPref = localStorage.getItem('userThemePreference');
    if (userPref) return normalizeThemeValue(userPref);
    
    // 2. Check if there's a platform default set by the admin
    const platformDefault = localStorage.getItem('platformThemeDefault');
    if (platformDefault) return normalizeThemeValue(platformDefault);

    // 3. Fallback to normal saved theme or light mode
    const savedTheme = localStorage.getItem('theme');
    return savedTheme ? normalizeThemeValue(savedTheme) : 'light';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    const handlePrefsUpdated = (event) => {
      const nextTheme = event?.detail?.themePreference;
      if (nextTheme === 'light' || nextTheme === 'dark') {
        setTheme(nextTheme);
      }
    };
    window.addEventListener(PREFERENCES_UPDATED_EVENT, handlePrefsUpdated);
    return () => window.removeEventListener(PREFERENCES_UPDATED_EVENT, handlePrefsUpdated);
  }, []);

  const persistThemeForCurrentUser = useCallback(async (normalizedTheme) => {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
      const email = currentUser.email?.trim().toLowerCase();
      if (!email) return;

      const registered = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
      let matched = registered.find((u) => u?.email?.toLowerCase() === email);
      let userId = currentUser.id || matched?.id;
      if (!userId) {
        matched = await api.ensureUserRecord(currentUser);
        userId = matched?.id;
      }
      if (!userId) return;

      const updatedRecord = await api.updateUserPreferences(userId, { themePreference: normalizedTheme });
      currentUser.id = updatedRecord?.id || userId;
      currentUser.themePreference = updatedRecord?.themePreference || normalizedTheme;
      localStorage.setItem('currentUser', JSON.stringify(currentUser));

      if (isAdminUser(currentUser)) {
        localStorage.setItem('platformThemeDefault', normalizedTheme);
      }

      if (Array.isArray(registered) && registered.length > 0) {
        const existsInCache = registered.some((u) => u?.email?.toLowerCase() === email);
        const nextRegistered = existsInCache
          ? registered.map((u) =>
              u?.email?.toLowerCase() === email
                ? { ...u, id: currentUser.id, themePreference: currentUser.themePreference }
                : u
            )
          : [
              ...registered,
              {
                ...matched,
                id: currentUser.id,
                fullName: matched.name || matched.fullName || currentUser.fullName,
                themePreference: currentUser.themePreference,
              },
            ];
        localStorage.setItem('registeredUsers', JSON.stringify(nextRegistered));
      }
    } catch (err) {
      console.warn('Failed to persist theme preference to backend:', err);
    }
  }, []);

  const setThemePreference = useCallback((newTheme, syncBackend = false) => {
    const normalized = normalizeThemeValue(newTheme);
    setTheme(normalized);
    localStorage.setItem('userThemePreference', normalized);
    if (syncBackend) {
      persistThemeForCurrentUser(normalized);
    }
  }, [persistThemeForCurrentUser]);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setThemePreference(newTheme, true);
  };

  const setPlatformThemeDefault = (newDefault) => {
    const normalizedDefault = normalizeThemeValue(newDefault); // 'light' or 'dark'
    localStorage.setItem('platformThemeDefault', normalizedDefault);
    // Overwrite active user preference to align all sessions to new admin default
    localStorage.removeItem('userThemePreference');
    setTheme(normalizedDefault);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setThemePreference, setPlatformThemeDefault }}>
      {children}
    </ThemeContext.Provider>
  );
};
