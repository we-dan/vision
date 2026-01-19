export type WeatherCondition =
  | 'sunny'
  | 'partlyCloudly'
  | 'cloudy'
  | 'rainy'
  | 'heavyRain'
  | 'thunderstorm'
  | 'snow'
  | 'mixedRain'
  | 'fog'
  | 'unknown';

export type WindDirection = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW';

export type TemperatureUnit = 'celsius' | 'fahrenheit';
export type WindSpeedUnit = 'ms' | 'kmh' | 'mph';

export interface Coordinates {
  lat: number;
  lon: number;
}

export interface CurrentWeather {
  location: string;
  coordinates: Coordinates;
  timestamp: string;
  temperature: number;
  feelsLike: number;
  condition: WeatherCondition;
  description: string;
  windSpeed: number;
  windDirection: WindDirection;
  windGust?: number;
  precipitation: number;
  humidity: number;
  pressure: number;
  visibility?: number;
  uvIndex?: number;
}

export interface HourlyForecast {
  time: string;
  temperature: number;
  feelsLike: number;
  condition: WeatherCondition;
  windSpeed: number;
  windDirection: WindDirection;
  precipitation: number;
  precipitationProbability: number;
  humidity: number;
  pressure: number;
  visibility?: number;
}

export interface DailyForecast {
  date: string;
  dayName: string;
  tempMin: number;
  tempMax: number;
  condition: WeatherCondition;
  description: string;
  windSpeed: number;
  windDirection: WindDirection;
  windGustMax?: number;
  precipitation: number;
  precipitationProbability: number;
  humidity: number;
  pressure: number;
  uvIndex?: number;
}

export interface AppError {
  code: 'API_FAILED' | 'NETWORK_ERROR' | 'PARSE_ERROR' | 'CACHE_MISS' | 'LOCATION_ERROR' | 'UNKNOWN';
  message: string;
  timestamp: string;
  details?: Record<string, unknown>;
}

export interface UserSettings {
  temperatureUnit: TemperatureUnit;
  windSpeedUnit: WindSpeedUnit;
  darkMode: 'system' | 'light' | 'dark';
  language: 'sv' | 'en';
}

export interface AppState {
  currentWeather: CurrentWeather | null;
  hourlyForecasts: HourlyForecast[] | null;
  dailyForecasts: DailyForecast[] | null;
  lastFetchedAt: string | null;
  cacheExpiresAt: string | null;
  isLoading: boolean;
  error: AppError | null;
  isOnline: boolean;
  isSyncing: boolean;
  lastSyncError?: AppError;
}

export interface CachedData {
  id: 'currentWeather' | 'hourlyForecasts' | 'dailyForecasts';
  data: CurrentWeather | HourlyForecast[] | DailyForecast[];
  timestamp: string;
  expiresAt: string;
}
