import { HourlyForecast as IHourlyForecast, TemperatureUnit, WindSpeedUnit } from '@/types/weather';
import { formatTemperature, formatWindSpeed, formatTime } from '@/utils/formatting';
import { getWeatherIcon, getWeatherFeel, getTemperatureGradient, getConditionOverlay, getConditionAccentColor } from '@/utils/weather-conditions';
import { Card } from '@/components/ui/card';


interface HourlyForecastProps {
  data: IHourlyForecast[] | null;
  tempUnit: TemperatureUnit;
  windUnit: WindSpeedUnit;
  isLoading: boolean;
}

export function HourlyForecast({ data, tempUnit, windUnit, isLoading }: HourlyForecastProps) {
  if (isLoading || !data || data.length === 0) {
    return (
      <Card className="bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 shadow-sm p-6 mb-6">
        <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-4">Nästa 24 timmar</h2>
        <div className="flex gap-4 overflow-x-auto pb-2">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="flex-shrink-0 w-20 h-24 bg-slate-200 dark:bg-slate-700 rounded-lg animate-pulse"></div>
          ))}
        </div>
      </Card>
    );
  }

  // Show only next 24 hours
  const next24 = data.slice(0, 24);

  return (
    <Card className="bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 shadow-sm p-6 mb-6">
      <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-4">Nästa 24 timmar</h2>
      <div className="flex gap-3 overflow-x-auto pb-2 scroll-smooth">
        {next24.map((hour, index) => {
          const feel = getWeatherFeel(hour.temperature, hour.condition);
          const gradient = getTemperatureGradient(feel);
          const overlay = getConditionOverlay(hour.condition);
          const accentColor = getConditionAccentColor(hour.condition);

          return (
            <div
              key={index}
              className={`flex-shrink-0 w-24 bg-gradient-to-br ${gradient} rounded-lg p-3 text-center border border-slate-200/50 dark:border-slate-700/50 hover:shadow-md transition-all ${overlay || ''}`}
            >
              <p className="text-sm text-slate-600 dark:text-slate-300 font-medium mb-2">{formatTime(hour.time)}</p>
              <p className="text-2xl mb-2">{getWeatherIcon(hour.condition)}</p>
              <p className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-1">{formatTemperature(hour.temperature, tempUnit)}</p>
              <p className={`text-xs ${accentColor} font-medium`}>💨 {formatWindSpeed(hour.windSpeed, windUnit)}</p>
              {hour.precipitationProbability > 10 && (
                <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">🌧️ {hour.precipitationProbability}%</p>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
