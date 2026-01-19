import { CurrentWeather, HourlyForecast, DailyForecast } from '@/types/weather';

const TEMP_MIN = -50;
const TEMP_MAX = 50;
const WIND_MIN = 0;
const WIND_MAX = 50;
const HUMIDITY_MIN = 0;
const HUMIDITY_MAX = 100;
const PRESSURE_MIN = 870;
const PRESSURE_MAX = 1050;

export function validateCurrentWeather(data: unknown): data is CurrentWeather {
  if (!data || typeof data !== 'object') return false;

  const w = data as Record<string, unknown>;

  const checks = [
    typeof w.location === 'string' && w.location.length > 0,
    typeof w.temperature === 'number' && w.temperature >= TEMP_MIN && w.temperature <= TEMP_MAX,
    typeof w.feelsLike === 'number' && w.feelsLike >= TEMP_MIN && w.feelsLike <= TEMP_MAX,
    typeof w.description === 'string',
    typeof w.windSpeed === 'number' && w.windSpeed >= WIND_MIN && w.windSpeed <= WIND_MAX,
    typeof w.precipitation === 'number' && w.precipitation >= 0,
    typeof w.humidity === 'number' && w.humidity >= HUMIDITY_MIN && w.humidity <= HUMIDITY_MAX,
    typeof w.pressure === 'number' && w.pressure >= PRESSURE_MIN && w.pressure <= PRESSURE_MAX,
    w.timestamp && !isNaN(new Date(w.timestamp as string).getTime()),
    w.coordinates && typeof w.coordinates === 'object',
  ];

  return checks.every(Boolean);
}

export function validateHourlyForecast(data: unknown): data is HourlyForecast {
  if (!data || typeof data !== 'object') return false;

  const h = data as Record<string, unknown>;

  const checks = [
    h.time && !isNaN(new Date(h.time as string).getTime()),
    typeof h.temperature === 'number' && h.temperature >= TEMP_MIN && h.temperature <= TEMP_MAX,
    typeof h.windSpeed === 'number' && h.windSpeed >= WIND_MIN && h.windSpeed <= WIND_MAX,
    typeof h.precipitation === 'number' && h.precipitation >= 0,
    typeof h.humidity === 'number' && h.humidity >= HUMIDITY_MIN && h.humidity <= HUMIDITY_MAX,
  ];

  return checks.every(Boolean);
}

export function validateDailyForecast(data: unknown): data is DailyForecast {
  if (!data || typeof data !== 'object') return false;

  const d = data as Record<string, unknown>;

  const checks = [
    typeof d.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d.date),
    typeof d.dayName === 'string',
    typeof d.tempMin === 'number' && d.tempMin >= TEMP_MIN && d.tempMin <= TEMP_MAX,
    typeof d.tempMax === 'number' && d.tempMax >= TEMP_MIN && d.tempMax <= TEMP_MAX,
    typeof d.description === 'string',
    typeof d.windSpeed === 'number' && d.windSpeed >= WIND_MIN && d.windSpeed <= WIND_MAX,
    typeof d.precipitation === 'number' && d.precipitation >= 0,
  ];

  return checks.every(Boolean);
}

export function isRecentTimestamp(timestamp: string, maxAgeHours: number = 3): boolean {
  try {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = diffMs / (1000 * 60 * 60);
    return diffHours < maxAgeHours;
  } catch {
    return false;
  }
}
