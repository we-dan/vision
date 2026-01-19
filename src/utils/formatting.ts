import { TemperatureUnit, WindSpeedUnit } from '@/types/weather';

export function convertTemperature(celsius: number, unit: TemperatureUnit): number {
  if (unit === 'fahrenheit') {
    return Math.round((celsius * 9) / 5 + 32);
  }
  return Math.round(celsius);
}

export function formatTemperature(celsius: number, unit: TemperatureUnit): string {
  const value = convertTemperature(celsius, unit);
  const symbol = unit === 'fahrenheit' ? '°F' : '°C';
  return `${value}${symbol}`;
}

export function convertWindSpeed(ms: number, unit: WindSpeedUnit): number {
  switch (unit) {
    case 'kmh':
      return Math.round(ms * 3.6);
    case 'mph':
      return Math.round(ms * 2.237);
    case 'ms':
    default:
      return Math.round(ms * 10) / 10;
  }
}

export function formatWindSpeed(ms: number, unit: WindSpeedUnit): string {
  const value = convertWindSpeed(ms, unit);
  const symbol = unit === 'kmh' ? 'km/h' : unit === 'mph' ? 'mph' : 'm/s';
  return `${value} ${symbol}`;
}

export function formatTime(isoString: string, includeDate = false): string {
  try {
    const date = new Date(isoString);
    if (includeDate) {
      return date.toLocaleString('sv-SE', {
        year: '2-digit',
        month: 'numeric',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    }
    return date.toLocaleString('sv-SE', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export function formatDate(isoString: string): string {
  try {
    const date = new Date(isoString);
    return date.toLocaleString('sv-SE', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return '';
  }
}

export function formatDateShort(isoString: string): string {
  try {
    const date = new Date(isoString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Idag';
    }
    if (date.toDateString() === tomorrow.toDateString()) {
      return 'Imorgon';
    }

    return date.toLocaleString('sv-SE', {
      weekday: 'short',
      month: 'numeric',
      day: 'numeric',
    });
  } catch {
    return '';
  }
}

export function formatRelativeTime(isoString: string): string {
  try {
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

    if (diffMinutes < 1) return 'just nu';
    if (diffMinutes < 60) return `${diffMinutes} min sedan`;
    if (diffHours < 24) return `${diffHours} tim sedan`;
    return `${Math.floor(diffHours / 24)} dagar sedan`;
  } catch {
    return '';
  }
}

export function formatPrecipitation(mm: number): string {
  if (mm < 0.1) return '0 mm';
  if (mm < 1) return `${(Math.round(mm * 10) / 10).toFixed(1)} mm`;
  return `${Math.round(mm)} mm`;
}

export function formatHumidity(percent: number): string {
  return `${Math.round(percent)}%`;
}

export function formatPressure(hPa: number): string {
  return `${Math.round(hPa)} hPa`;
}
