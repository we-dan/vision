import { CachedData, CurrentWeather, HourlyForecast, DailyForecast } from '@/types/weather';

const DB_NAME = 'goteborg-weather-db';
const DB_VERSION = 1;
const STORE_NAME = 'weatherCache';
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes
const MAX_CACHE_AGE_DAYS = 7;

let db: IDBDatabase | null = null;

export async function initializeCache(): Promise<void> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      db = request.result;
      resolve();
    };

    request.onupgradeneeded = (event) => {
      const database = (event.target as IDBOpenDBRequest).result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
  });
}

export async function getFromCache(id: 'currentWeather' | 'hourlyForecasts' | 'dailyForecasts'): Promise<CachedData | null> {
  if (!db) await initializeCache();

  return new Promise((resolve, reject) => {
    const transaction = db!.transaction(STORE_NAME, 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.get(id);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const result = request.result as CachedData | undefined;

      if (!result) {
        resolve(null);
        return;
      }

      // Check if expired
      const now = new Date().getTime();
      const expiresAt = new Date(result.expiresAt).getTime();

      if (now > expiresAt) {
        // Cache expired, delete it
        deleteFromCache(id).catch(console.error);
        resolve(null);
        return;
      }

      // Check if older than 7 days
      const timestamp = new Date(result.timestamp).getTime();
      const ageMs = now - timestamp;
      const ageDays = ageMs / (1000 * 60 * 60 * 24);

      if (ageDays > MAX_CACHE_AGE_DAYS) {
        deleteFromCache(id).catch(console.error);
        resolve(null);
        return;
      }

      resolve(result);
    };
  });
}

export async function saveToCache(
  id: 'currentWeather' | 'hourlyForecasts' | 'dailyForecasts',
  data: CurrentWeather | HourlyForecast[] | DailyForecast[]
): Promise<void> {
  if (!db) await initializeCache();

  return new Promise((resolve, reject) => {
    const now = new Date().toISOString();
    const expiresAt = new Date(new Date().getTime() + CACHE_TTL_MS).toISOString();

    const cachedData: CachedData = {
      id,
      data,
      timestamp: now,
      expiresAt,
    };

    const transaction = db!.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.put(cachedData);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
}

export async function deleteFromCache(id: 'currentWeather' | 'hourlyForecasts' | 'dailyForecasts'): Promise<void> {
  if (!db) await initializeCache();

  return new Promise((resolve, reject) => {
    const transaction = db!.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.delete(id);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
}

export async function clearAllCache(): Promise<void> {
  if (!db) await initializeCache();

  return new Promise((resolve, reject) => {
    const transaction = db!.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.clear();

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
}
