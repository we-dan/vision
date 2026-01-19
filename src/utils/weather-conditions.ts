import { WeatherCondition } from '@/types/weather';

// SMHI weather codes to our condition types
const SMHI_CODE_MAP: Record<number, WeatherCondition> = {
  1: 'sunny', // Clear sky
  2: 'sunny', // Nearly clear sky
  3: 'partlyCloudly', // Variable cloudiness
  4: 'partlyCloudly', // Halfclear sky
  5: 'cloudy', // Cloudy sky
  6: 'cloudy', // Overcast
  7: 'fog', // Fog
  8: 'rainy', // Light rain
  9: 'rainy', // Moderate rain
  10: 'heavyRain', // Heavy rain
  11: 'thunderstorm', // Thunderstorm
  12: 'rainy', // Light sleet
  13: 'rainy', // Moderate sleet
  14: 'heavyRain', // Heavy sleet
  15: 'snow', // Light snow
  16: 'snow', // Moderate snow
  17: 'heavyRain', // Heavy snow
  18: 'rainy', // Thunder
  19: 'thunderstorm', // Thunderstorm with sleet
  20: 'thunderstorm', // Thunderstorm with snow
};

export function smhiCodeToCondition(code: number): WeatherCondition {
  return SMHI_CODE_MAP[code] || 'unknown';
}

export function getWeatherIcon(condition: WeatherCondition): string {
  const icons: Record<WeatherCondition, string> = {
    sunny: '☀️',
    partlyCloudly: '⛅',
    cloudy: '☁️',
    rainy: '🌧️',
    heavyRain: '⛈️',
    thunderstorm: '⚡',
    snow: '❄️',
    mixedRain: '🌨️',
    fog: '🌫️',
    unknown: '🌤️',
  };
  return icons[condition];
}

export function getWeatherDescription(condition: WeatherCondition): string {
  const descriptions: Record<WeatherCondition, string> = {
    sunny: 'Soligt',
    partlyCloudly: 'Delvis molnigt',
    cloudy: 'Molnigt',
    rainy: 'Regn',
    heavyRain: 'Kraftigt regn',
    thunderstorm: 'Åskväder',
    snow: 'Snö',
    mixedRain: 'Blandad nederbörd',
    fog: 'Dimma',
    unknown: 'Okänt väder',
  };
  return descriptions[condition];
}

export function getWeatherColor(condition: WeatherCondition): string {
  const colors: Record<WeatherCondition, string> = {
    sunny: 'text-yellow-500',
    partlyCloudly: 'text-yellow-400',
    cloudy: 'text-gray-400',
    rainy: 'text-blue-500',
    heavyRain: 'text-blue-600',
    thunderstorm: 'text-purple-600',
    snow: 'text-blue-300',
    mixedRain: 'text-blue-500',
    fog: 'text-gray-400',
    unknown: 'text-gray-500',
  };
  return colors[condition];
}

/**
 * Semantic weather color system based on FEEL and ACTION
 * Maps temperature + condition to user experience, NOT abstract weather codes
 */

export type WeatherFeel =
  | 'freezing'      // <-10°C: Dangerous cold, layer up heavily
  | 'very-cold'     // -10 to 0°C: Cold, need winter gear
  | 'cold'          // 0 to 10°C: Chilly, jacket weather
  | 'mild'          // 10 to 20°C: Comfortable, light layers
  | 'warm'          // 20 to 28°C: Pleasant, T-shirt weather
  | 'hot';          // >28°C: Hot, stay cool

export function getWeatherFeel(temp: number, condition: WeatherCondition): WeatherFeel {
  // Adjust for wind chill / rain discomfort
  const effectiveTemp = condition === 'rainy' || condition === 'snow' ? temp - 3 : temp;

  if (effectiveTemp < -10) return 'freezing';
  if (effectiveTemp < 0) return 'very-cold';
  if (effectiveTemp < 10) return 'cold';
  if (effectiveTemp < 20) return 'mild';
  if (effectiveTemp < 28) return 'warm';
  return 'hot';
}

/**
 * Card gradient backgrounds based on FEEL
 * Light mode: Subtle, readable gradients
 * Dark mode: Muted, non-distracting tones
 */
export function getTemperatureGradient(feel: WeatherFeel): string {
  const gradients: Record<WeatherFeel, string> = {
    freezing: 'from-blue-100 via-indigo-100 to-purple-100 dark:from-blue-950/40 dark:via-indigo-950/40 dark:to-purple-950/40',
    'very-cold': 'from-cyan-100 via-blue-100 to-sky-100 dark:from-cyan-950/40 dark:via-blue-950/40 dark:to-sky-950/40',
    cold: 'from-slate-100 via-gray-100 to-zinc-100 dark:from-slate-900/40 dark:via-gray-900/40 dark:to-zinc-900/40',
    mild: 'from-emerald-50 via-green-50 to-teal-50 dark:from-emerald-950/30 dark:via-green-950/30 dark:to-teal-950/30',
    warm: 'from-amber-50 via-yellow-50 to-orange-50 dark:from-amber-950/30 dark:via-yellow-950/30 dark:to-orange-950/30',
    hot: 'from-orange-100 via-red-100 to-pink-100 dark:from-orange-950/40 dark:via-red-950/40 dark:to-pink-950/40',
  };
  return gradients[feel];
}

/**
 * Weather condition overlay (optional layer on top of temperature gradient)
 * Used for severe conditions that need extra visual emphasis
 */
export function getConditionOverlay(condition: WeatherCondition): string | null {
  const overlays: Partial<Record<WeatherCondition, string>> = {
    thunderstorm: 'ring-2 ring-purple-500/30 dark:ring-purple-400/20',
    heavyRain: 'ring-2 ring-blue-500/30 dark:ring-blue-400/20',
  };
  return overlays[condition] || null;
}

export function getWeatherBgColor(condition: WeatherCondition): string {
  const bgColors: Record<WeatherCondition, string> = {
    sunny: 'from-orange-100 to-red-50 dark:from-orange-950 dark:to-red-950',
    partlyCloudly: 'from-yellow-50 to-orange-100 dark:from-yellow-950 dark:to-orange-950',
    cloudy: 'from-slate-100 to-blue-100 dark:from-slate-800 dark:to-blue-900',
    rainy: 'from-cyan-100 to-blue-150 dark:from-cyan-900 dark:to-blue-900',
    heavyRain: 'from-blue-200 to-purple-200 dark:from-blue-900 dark:to-purple-900',
    thunderstorm: 'from-purple-200 to-slate-300 dark:from-purple-900 dark:to-slate-800',
    snow: 'from-blue-100 to-cyan-100 dark:from-blue-900 dark:to-cyan-900',
    mixedRain: 'from-teal-100 to-blue-200 dark:from-teal-900 dark:to-blue-900',
    fog: 'from-gray-150 to-slate-200 dark:from-gray-800 dark:to-slate-700',
    unknown: 'from-gray-100 to-slate-100 dark:from-gray-800 dark:to-slate-800',
  };
  return bgColors[condition];
}

// Get detail card accent color based on condition (semantic)
export function getConditionAccentColor(condition: WeatherCondition): string {
  const accents: Record<WeatherCondition, string> = {
    sunny: 'text-orange-600 dark:text-orange-400',
    partlyCloudly: 'text-yellow-600 dark:text-yellow-400',
    cloudy: 'text-slate-600 dark:text-slate-400',
    rainy: 'text-cyan-600 dark:text-cyan-400',
    heavyRain: 'text-blue-600 dark:text-blue-400',
    thunderstorm: 'text-purple-600 dark:text-purple-400',
    snow: 'text-blue-600 dark:text-blue-400',
    mixedRain: 'text-teal-600 dark:text-teal-400',
    fog: 'text-gray-600 dark:text-gray-400',
    unknown: 'text-gray-600 dark:text-gray-400',
  };
  return accents[condition];
}

// Wind direction degrees to compass direction
export function degreesToWindDirection(degrees: number): string {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const index = Math.round(degrees / 45) % 8;
  return directions[index];
}

export function windDirectionToEmoji(degrees: number): string {
  const dir = Math.round(degrees / 45) % 8;
  const arrows = ['↓', '↙', '←', '↖', '↑', '↗', '→', '↘'];
  return arrows[dir];
}

// Wind condition description based on speed
export function getWindDescription(speed: number): string {
  if (speed < 1) return 'Lugnt';
  if (speed < 3) return 'Svag vind';
  if (speed < 6) return 'Lätt vind';
  if (speed < 10) return 'Måttlig vind';
  if (speed < 15) return 'Frisk vind';
  if (speed < 20) return 'Stark vind';
  if (speed < 25) return 'Mycket stark vind';
  return 'Orkan';
}

// Precipitation probability to description
export function getPrecipitationDescription(probability: number): string {
  if (probability < 10) return 'Ingen';
  if (probability < 25) return 'Låg';
  if (probability < 50) return 'Måttlig';
  if (probability < 75) return 'Hög';
  return 'Mycket hög';
}

// UV index to description and risk level
export function getUVIndexDescription(uvIndex?: number): { description: string; risk: string } {
  if (!uvIndex) return { description: 'Okänd', risk: 'unknown' };

  if (uvIndex < 2) return { description: `${uvIndex} - Låg`, risk: 'low' };
  if (uvIndex < 5) return { description: `${uvIndex} - Måttlig`, risk: 'moderate' };
  if (uvIndex < 7) return { description: `${uvIndex} - Hög`, risk: 'high' };
  if (uvIndex < 10) return { description: `${uvIndex} - Mycket hög`, risk: 'very-high' };
  return { description: `${uvIndex}+ - Extrem`, risk: 'extreme' };
}
