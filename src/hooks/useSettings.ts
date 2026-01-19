import { useState, useEffect, useCallback } from 'react';
import { UserSettings, TemperatureUnit, WindSpeedUnit } from '@/types/weather';

const SETTINGS_KEY = 'goteborg-weather-settings';

const defaultSettings: UserSettings = {
  temperatureUnit: 'celsius',
  windSpeedUnit: 'ms',
  darkMode: 'system',
  language: 'sv',
};

export function useSettings() {
  const [settings, setSettingsState] = useState<UserSettings>(defaultSettings);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load settings from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(SETTINGS_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setSettingsState({ ...defaultSettings, ...parsed });
      }
    } catch (err) {
      console.error('Error loading settings:', err);
    }
    setIsLoaded(true);
  }, []);

  const setSettings = useCallback((newSettings: Partial<UserSettings>) => {
    setSettingsState((prev) => {
      const updated = { ...prev, ...newSettings };
      try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));
      } catch (err) {
        console.error('Error saving settings:', err);
      }
      return updated;
    });
  }, []);

  const setTemperatureUnit = useCallback((unit: TemperatureUnit) => {
    setSettings({ temperatureUnit: unit });
  }, [setSettings]);

  const setWindSpeedUnit = useCallback((unit: WindSpeedUnit) => {
    setSettings({ windSpeedUnit: unit });
  }, [setSettings]);

  const setDarkMode = useCallback((mode: 'system' | 'light' | 'dark') => {
    setSettings({ darkMode: mode });
  }, [setSettings]);

  const setLanguage = useCallback((lang: 'sv' | 'en') => {
    setSettings({ language: lang });
  }, [setSettings]);

  return {
    settings,
    isLoaded,
    setSettings,
    setTemperatureUnit,
    setWindSpeedUnit,
    setDarkMode,
    setLanguage,
  };
}
