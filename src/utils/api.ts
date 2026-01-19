import { CurrentWeather, HourlyForecast, DailyForecast, AppError } from '@/types/weather';
import { smhiCodeToCondition } from './weather-conditions';
import { validateCurrentWeather, validateHourlyForecast, validateDailyForecast } from './validation';

const SMHI_BASE_URL = 'https://opendata-download-metfcst.smhi.se/api/category/pmp3g/version/2/geotype/point';
const GOTEBORG_LAT = 57.7063;
const GOTEBORG_LON = 11.9674;
const API_TIMEOUT = 5000;

interface SMHIResponse {
  approvedTime: string;
  referenceTime: string;
  geometry: {
    type: string;
    coordinates: number[][];
  };
  timeSeries: Array<{
    validTime: string;
    parameters: Array<{
      name: string;
      levelType: string;
      level: number;
      unit: string;
      values: number[];
    }>;
  }>;
}

function getParameterValue(timeSeries: SMHIResponse['timeSeries'][0], paramName: string): number | null {
  const param = timeSeries.parameters.find((p) => p.name === paramName);
  return param?.values[0] ?? null;
}

function parseSMHIResponse(response: SMHIResponse): {
  current: CurrentWeather;
  hourly: HourlyForecast[];
  daily: DailyForecast[];
  error?: AppError;
} {
  const now = new Date();
  const hourlyData: HourlyForecast[] = [];
  const dailyMap = new Map<string, HourlyForecast[]>();

  // Parse all hourly data
  for (const timeSeries of response.timeSeries) {
    const temp = getParameterValue(timeSeries, 't') ?? 0;
    const wind = getParameterValue(timeSeries, 'ws') ?? 0;
    const windDir = getParameterValue(timeSeries, 'wd') ?? 0;
    const precipProb = getParameterValue(timeSeries, 'ptype') ?? 0;
    const precip = getParameterValue(timeSeries, 'pmean') ?? 0;
    const humidity = getParameterValue(timeSeries, 'r') ?? 0;
    const pressure = getParameterValue(timeSeries, 'p') ?? 1013;
    const weatherCode = getParameterValue(timeSeries, 'Wsymb2') ?? 0;

    const hourlyEntry: HourlyForecast = {
      time: timeSeries.validTime,
      temperature: temp,
      feelsLike: temp,
      condition: smhiCodeToCondition(weatherCode),
      windSpeed: wind,
      windDirection: getWindDirectionFromDegrees(windDir),
      precipitation: precip,
      precipitationProbability: precipProb,
      humidity: humidity,
      pressure: pressure,
    };

    if (validateHourlyForecast(hourlyEntry)) {
      hourlyData.push(hourlyEntry);

      // Group by day for daily forecast
      const date = new Date(timeSeries.validTime);
      const dateKey = date.toISOString().split('T')[0];
      if (!dailyMap.has(dateKey)) {
        dailyMap.set(dateKey, []);
      }
      dailyMap.get(dateKey)!.push(hourlyEntry);
    }
  }

  // Build daily forecasts from hourly data
  const dailyData: DailyForecast[] = [];
  for (const [dateKey, hourlyEntries] of Array.from(dailyMap.entries()).slice(0, 7)) {
    if (hourlyEntries.length === 0) continue;

    const temps = hourlyEntries.map((h) => h.temperature);
    const winds = hourlyEntries.map((h) => h.windSpeed);
    const precipTotals = hourlyEntries.map((h) => h.precipitation);
    const conditions = hourlyEntries.map((h) => h.condition);

    // Find dominant condition (count occurrences)
    const conditionCounts = new Map<string, number>();
    for (const cond of conditions) {
      conditionCounts.set(cond, (conditionCounts.get(cond) ?? 0) + 1);
    }
    const dominantCondition = [...conditionCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || 'unknown';

    const date = new Date(dateKey);
    const today = new Date();
    let dayName = '';
    if (date.toDateString() === today.toDateString()) {
      dayName = 'Idag';
    } else {
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      if (date.toDateString() === tomorrow.toDateString()) {
        dayName = 'Imorgon';
      } else {
        dayName = date.toLocaleString('sv-SE', { weekday: 'short', month: 'numeric', day: 'numeric' });
      }
    }

    const dailyEntry: DailyForecast = {
      date: dateKey,
      dayName,
      tempMin: Math.min(...temps),
      tempMax: Math.max(...temps),
      condition: dominantCondition as any,
      description: dominantCondition,
      windSpeed: winds.reduce((a, b) => a + b, 0) / winds.length,
      windDirection: getWindDirectionFromDegrees(0),
      precipitation: precipTotals.reduce((a, b) => a + b, 0),
      precipitationProbability: Math.round(precipTotals.reduce((a, b) => a + b, 0) / precipTotals.length),
      humidity: 0,
      pressure: 0,
    };

    if (validateDailyForecast(dailyEntry)) {
      dailyData.push(dailyEntry);
    }
  }

  // Create current weather from first entry
  const currentEntry = hourlyData[0];
  const current: CurrentWeather = {
    location: 'Göteborg',
    coordinates: { lat: GOTEBORG_LAT, lon: GOTEBORG_LON },
    timestamp: now.toISOString(),
    temperature: currentEntry?.temperature ?? 0,
    feelsLike: currentEntry?.feelsLike ?? 0,
    condition: currentEntry?.condition ?? 'unknown',
    description: currentEntry?.condition ?? 'unknown',
    windSpeed: currentEntry?.windSpeed ?? 0,
    windDirection: currentEntry?.windDirection ?? 'N',
    precipitation: currentEntry?.precipitation ?? 0,
    humidity: currentEntry?.humidity ?? 0,
    pressure: currentEntry?.pressure ?? 1013,
  };

  if (!validateCurrentWeather(current)) {
    return {
      current: {
        location: 'Göteborg',
        coordinates: { lat: GOTEBORG_LAT, lon: GOTEBORG_LON },
        timestamp: now.toISOString(),
        temperature: 0,
        feelsLike: 0,
        condition: 'unknown',
        description: 'Kunde inte hämta väder',
        windSpeed: 0,
        windDirection: 'N',
        precipitation: 0,
        humidity: 0,
        pressure: 1013,
      },
      hourly: [],
      daily: [],
      error: {
        code: 'PARSE_ERROR',
        message: 'Felaktig väderdata från SMHI',
        timestamp: now.toISOString(),
      },
    };
  }

  return {
    current,
    hourly: hourlyData,
    daily: dailyData,
  };
}

function getWindDirectionFromDegrees(degrees: number): any {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const index = Math.round(degrees / 45) % 8;
  return directions[index];
}

export async function fetchWeatherData(): Promise<{
  current: CurrentWeather;
  hourly: HourlyForecast[];
  daily: DailyForecast[];
  error?: AppError;
}> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT);

    const url = `${SMHI_BASE_URL}/lon/${GOTEBORG_LON}/lat/${GOTEBORG_LAT}/data.json`;
    const response = await fetch(url, { signal: controller.signal });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`SMHI API error: ${response.status}`);
    }

    const data: SMHIResponse = await response.json();
    return parseSMHIResponse(data);
  } catch (error) {
    const now = new Date().toISOString();
    let errorCode: AppError['code'] = 'API_FAILED';
    let message = 'Kunde inte hämta väder från SMHI';

    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        errorCode = 'NETWORK_ERROR';
        message = 'Tidsgränsen för väderdata överskreds';
      } else if (error.message.includes('Failed to fetch')) {
        errorCode = 'NETWORK_ERROR';
        message = 'Nätverksfel vid hämtning av väder';
      } else if (error.message.includes('JSON')) {
        errorCode = 'PARSE_ERROR';
        message = 'Kunde inte tolka väderdata';
      }
    }

    return {
      current: {
        location: 'Göteborg',
        coordinates: { lat: GOTEBORG_LAT, lon: GOTEBORG_LON },
        timestamp: now,
        temperature: 0,
        feelsLike: 0,
        condition: 'unknown',
        description: message,
        windSpeed: 0,
        windDirection: 'N',
        precipitation: 0,
        humidity: 0,
        pressure: 1013,
      },
      hourly: [],
      daily: [],
      error: {
        code: errorCode,
        message,
        timestamp: now,
      },
    };
  }
}
