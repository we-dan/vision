# DATA - Datamodeller & TypeScript Interfaces
## Introduktion
Denna sektion beskriver datamodellerna och TypeScript-gränssnitten för vår väderapp. Vi fokuserar på att skapa en robust och skalbar datastruktur som möjliggör snabb och effektiv datahantering.

## Core Data Entities
### 1. Weather (Aktuellt Väder)
```typescript
interface CurrentWeather {
  location: string; // "Göteborg"
  coordinates: Coordinates; // { lat: 57.7063, lon: 11.9674 }
  timestamp: ISO8601String; // "2026-01-19T14:32:00Z"
  temperature: number; // Celsius, e.g., 7
  feelsLike: number; // Perceived temperature, e.g., 4
  condition: WeatherCondition; // "sunny" | "cloudy" | "rainy" | etc.
  description: string; // "Molnigt, lätt vind från väst"
  windSpeed: number; // m/s, e.g., 4
  windDirection: WindDirection; // "N" | "NE" | "E" | etc.
  windGust?: number; // Optional gust speed in m/s
  precipitation: number; // mm, e.g., 0
  humidity: number; // %, 0-100, e.g., 72
  pressure: number; // hPa, e.g., 1012
  visibility?: number; // meters (optional, may not be in SMHI)
  uvIndex?: number; // 0-11+ (optional)
}

interface Coordinates {
  lat: number;
  lon: number;
}

type WeatherCondition = 
  | "sunny"
  | "partlyCloudly"
  | "cloudy"
  | "rainy"
  | "heavyRain"
  | "thunderstorm"
  | "snow"
  | "mixedRain"
  | "fog"
  | "unknown";

type WindDirection = "N" | "NE" | "E" | "SE" | "S" | "SW" | "W" | "NW";
```

### 2. Hourly Forecast (Timsvis Prognos)
```typescript
interface HourlyForecast {
  time: ISO8601String; // "2026-01-19T15:00:00Z"
  temperature: number; // Celsius
  feelsLike: number;
  condition: WeatherCondition;
  windSpeed: number; // m/s
  windDirection: WindDirection;
  precipitation: number; // mm
  precipitationProbability: number; // %, 0-100
  humidity: number; // %
  pressure: number; // hPa
  visibility?: number; // meters
}

interface HourlyForecastResponse {
  location: string; // "Göteborg"
  coordinates: Coordinates;
  forecasts: HourlyForecast[]; // Next 48 hours
  generatedAt: ISO8601String; // When SMHI generated this forecast
  validUntil: ISO8601String; // Forecast expiry
}
```

### 3. Daily Forecast (7-Dagars Prognos)
```typescript
interface DailyForecast {
  date: string; // "2026-01-19" (YYYY-MM-DD)
  dayName: string; // "Idag", "Imorgon", "Mån 20 jan"
  tempMin: number; // Celsius
  tempMax: number;
  condition: WeatherCondition; // Dominant condition for the day
  description: string; // e.g., "Molnigt med regnskurar"
  windSpeed: number; // m/s (daily average)
  windDirection: WindDirection;
  windGustMax?: number; // Peak gust for the day
  precipitation: number; // mm total for the day
  precipitationProbability: number; // %
  humidity: number; // Average humidity
  pressure: number; // Average pressure
  uvIndex?: number; // Max UV index for the day
}

interface DailyForecastResponse {
  location: string;
  coordinates: Coordinates;
  forecasts: DailyForecast[]; // Next 7 days
  generatedAt: ISO8601String;
  validUntil: ISO8601String;
}
```

### 4. App State (Cached Data & UI State)
```typescript
interface AppState {
  currentWeather: CurrentWeather | null;
  hourlyForecasts: HourlyForecast[] | null;
  dailyForecasts: DailyForecast[] | null;
  lastFetchedAt: ISO8601String | null;
  cacheExpiresAt: ISO8601String | null; // 30 minutes from lastFetchedAt
  isLoading: boolean;
  error: AppError | null;
  isOnline: boolean;
  isDarkMode: boolean;
  settings: UserSettings;
  isSyncing: boolean; // True while fetching from API
  lastSyncError?: AppError;
}

interface UserSettings {
  temperatureUnit: "celsius" | "fahrenheit";
  windSpeedUnit: "ms" | "kmh" | "mph"; // m/s, km/h, or mph
  darkMode: "system" | "light" | "dark";
  language: "sv" | "en";
}

interface AppError {
  code: ErrorCode;
  message: string;
  timestamp: ISO8601String;
  details?: Record<string, unknown>;
}

type ErrorCode = 
  | "API_FAILED"
  | "NETWORK_ERROR"
  | "PARSE_ERROR"
  | "CACHE_MISS"
  | "LOCATION_ERROR"
  | "UNKNOWN";
```

## SMHI API Response Mapping
```typescript
function mapSMHIToCurrentWeather(smhiResponse: unknown): CurrentWeather {
  // Implement mapping logic here
}
```

## Validation Rules
```typescript
const TEMP_MIN = -50; // Celsius (extreme low)
const TEMP_MAX = 50;  // Celsius (extreme high)

const WIND_MIN = 0;    // m/s
const WIND_MAX = 50;   // m/s (hurricane-force)

const HUMIDITY_MIN = 0;
const HUMIDITY_MAX = 100;
const PRESSURE_MIN = 870;  // hPa (extreme low)
const PRESSURE_MAX = 1050; // hPa (extreme high)

function validateCurrentWeather(data: CurrentWeather): ValidationResult {
  const errors: string[] = [];
  
  if (data.temperature < TEMP_MIN || data.temperature > TEMP_MAX) {
    errors.push(`Temperature out of bounds: ${data.temperature}°C`);
  }
  
  if (data.windSpeed < WIND_MIN || data.windSpeed > WIND_MAX) {
    errors.push(`Wind speed out of bounds: ${data.windSpeed} m/s`);
  }
  
  if (data.humidity < HUMIDITY_MIN || data.humidity > HUMIDITY_MAX) {
    errors.push(`Humidity out of bounds: ${data.humidity}%`);
  }
  
  if (data.pressure < PRESSURE_MIN || data.pressure > PRESSURE_MAX) {
    errors.push(`Pressure out of bounds: ${data.pressure} hPa`);
  }
  
  if (!data.location || data.location.trim() === "") {
    errors.push("Location is required");
  }
  
  if (!data.timestamp || isNaN(new Date(data.timestamp sacr).getTime())) {
    errors.push("Invalid timestamp");
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
}

interface ValidationResult {
  isValid: boolean;
  errors: string[];
}
```

## Data Relationships & Flow
```
┌──────────────────┐
│   SMHI API       │ (Calls every 30 min)
└────────┬─────────┘
         │
         v
┌──────────────────────────────┐
│  Parse & Validate Response   │
└────────┬─────────────────────┘
         │
    ┌────┴────┐
    v         v
 Success    Error
    │         │
    v         v
┌─────────┐ ┌──────────────┐
│  Cache  │ │ Use old cache│
│  Data   │ │ + error flag │
└────┬────┘ └──────────────┘
     │
     v
┌──────────────────────────┐
│   Update App State       │
│ (currentWeather,         │
│  hourlyForecasts, etc)   │
└────────┬─────────────────┘
         │
         v
┌──────────────────────────┐
│   Render UI              │
│ (React/Vue/etc)          │
└──────────────────────────┘
```

## Storage & Caching Strategy
```typescript
interface CacheStore {
  storeName: "weatherCache";
  keyPath: "id";
  indexes: [
    { name: "timestamp", keyPath: "timestamp" },
    { name: "expiresAt", keyPath: "expiresAt" }
  ];
}

interface CachedData {
  id: string; // "currentWeather" | "hourlyForecasts" | "dailyForecasts"
  data: CurrentWeather | HourlyForecast[] | DailyForecast[];
  timestamp: ISO8601String;
  expiresAt: ISO8601String; // 30 min from timestamp
}
```

## Type Safety & Constants
```typescript
type ISO8601String = string & { readonly __brand: "ISO8601" };
type TemperatureCelsius = number & { readonly __brand: "TemperatureCelsius" };
type WindSpeedMS = number & { readonly __brand: "WindSpeedMS" };
type PercentValue = number & { readonly __brand: "PercentValue" }; // 0-100

const SMHI_BASE_URL = "https://opendata-download-metfcst.smhi.se/api/category/pmp3g/version/2/geotype/point";
const GOTEBORG_LAT = 57.7063;
const GOTEBORG_LON = 11.9674;
const SMHI_FORECAST_HOURS = 48; // SMHI provides up to 48 hours
const CACHE_TTL_MINUTES = 30;
const CACHE_MAX_AGE_DAYS = 7;
```

## Error Handling & Recovery
```typescript
interface DataFetchOptions {
  forceRefresh?: boolean; // Bypass cache
  timeout?: number; // ms, default 5000
  retryCount?: number; // How many times to retry, default 2
}

async function fetchWeatherData(
  options: DataFetchOptions = {}
): Promise<CurrentWeather | CacheError> {
  // Implement fetch logic here
}

class CacheError extends Error {
  constructor(message: string, public originalError: unknown) {
    super(message);
    this.name = "CacheError";
  }
}