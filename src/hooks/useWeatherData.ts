import { useState, useEffect, useCallback } from 'react';
import { CurrentWeather, HourlyForecast, DailyForecast, AppError } from '@/types/weather';
import { fetchWeatherData } from '@/utils/api';
import { getFromCache, saveToCache, initializeCache } from '@/utils/cache';

interface UseWeatherDataResult {
  current: CurrentWeather | null;
  hourly: HourlyForecast[] | null;
  daily: DailyForecast[] | null;
  isLoading: boolean;
  isSyncing: boolean;
  error: AppError | null;
  lastUpdated: string | null;
  isOnline: boolean;
  refresh: () => Promise<void>;
}

export function useWeatherData(): UseWeatherDataResult {
  const [current, setCurrent] = useState<CurrentWeather | null>(null);
  const [hourly, setHourly] = useState<HourlyForecast[] | null>(null);
  const [daily, setDaily] = useState<DailyForecast[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [error, setError] = useState<AppError | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  const loadFromCache = useCallback(async () => {
    try {
      await initializeCache();
      const [currentCache, hourlyCache, dailyCache] = await Promise.all([
        getFromCache('currentWeather'),
        getFromCache('hourlyForecasts'),
        getFromCache('dailyForecasts'),
      ]);

      if (currentCache?.data) {
        setCurrent(currentCache.data as CurrentWeather);
        setLastUpdated(currentCache.timestamp);
      }
      if (hourlyCache?.data) {
        setHourly(hourlyCache.data as HourlyForecast[]);
      }
      if (dailyCache?.data) {
        setDaily(dailyCache.data as DailyForecast[]);
      }

      setIsLoading(false);
    } catch (err) {
      console.error('Error loading from cache:', err);
      setIsLoading(false);
    }
  }, []);

  const fetchAndCache = useCallback(async () => {
    if (!isOnline) return;

    setIsSyncing(true);
    try {
      const result = await fetchWeatherData();

      if (result.error) {
        setError(result.error);
      } else {
        setError(null);
      }

      setCurrent(result.current);
      setHourly(result.hourly);
      setDaily(result.daily);

      if (result.hourly.length > 0) {
        setLastUpdated(new Date().toISOString());
      }

      // Save to cache
      await Promise.all([
        saveToCache('currentWeather', result.current),
        saveToCache('hourlyForecasts', result.hourly),
        saveToCache('dailyForecasts', result.daily),
      ]);
    } catch (err) {
      console.error('Error fetching weather data:', err);
      setError({
        code: 'API_FAILED',
        message: 'Kunde inte hämta väder',
        timestamp: new Date().toISOString(),
      });
    } finally {
      setIsSyncing(false);
    }
  }, [isOnline]);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    await loadFromCache();
    await fetchAndCache();
  }, [loadFromCache, fetchAndCache]);

  // Initial load
  useEffect(() => {
    loadFromCache();
    if (isOnline) {
      fetchAndCache();
    }
  }, []);

  // Handle online/offline
  useEffect(() => {
    function handleOnline() {
      setIsOnline(true);
      fetchAndCache();
    }

    function handleOffline() {
      setIsOnline(false);
    }

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [fetchAndCache]);

  // Auto-refresh every 30 minutes
  useEffect(() => {
    const interval = setInterval(() => {
      if (isOnline) {
        fetchAndCache();
      }
    }, 30 * 60 * 1000); // 30 minutes

    return () => clearInterval(interval);
  }, [isOnline, fetchAndCache]);

  return {
    current,
    hourly,
    daily,
    isLoading,
    isSyncing,
    error,
    lastUpdated,
    isOnline,
    refresh,
  };
}
