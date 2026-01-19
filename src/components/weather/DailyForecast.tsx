import { DailyForecast as IDailyForecast, TemperatureUnit, WindSpeedUnit } from '@/types/weather';
import { formatTemperature } from '@/utils/formatting';
import { getWeatherIcon, getWeatherFeel, getTemperatureGradient, getConditionOverlay, getConditionAccentColor } from '@/utils/weather-conditions';
import { Card } from '@/components/ui/card';


interface DailyForecastProps {
  data: IDailyForecast[] | null;
  tempUnit: TemperatureUnit;
  windUnit: WindSpeedUnit;
  isLoading: boolean;
}

export function DailyForecast({ data, tempUnit, windUnit: _windUnit, isLoading }: DailyForecastProps) {
  if (isLoading || !data || data.length === 0) {
    return (
      <Card className="bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 shadow-sm p-6">
        <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-4">7-dagars prognos</h2>
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-12 bg-slate-200 dark:bg-slate-700 rounded-lg animate-pulse"></div>
          ))}
        </div>
      </Card>
    );
  }

  // Show next 7 days
  const next7Days = data.slice(0, 7);

  return (
    <Card className="bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 shadow-sm p-6">
      <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-4">7-dagars prognos</h2>
      <div className="space-y-2">
        {next7Days.map((day, index) => {
          // Use average temp for feel calculation
          const avgTemp = (day.tempMin + day.tempMax) / 2;
          const feel = getWeatherFeel(avgTemp, day.condition);
          const gradient = getTemperatureGradient(feel);
          const overlay = getConditionOverlay(day.condition);
          const accentColor = getConditionAccentColor(day.condition);

          return (
            <div
              key={index}
              className={`flex items-center justify-between p-4 bg-gradient-to-r ${gradient} rounded-lg hover:shadow-md transition-all border border-slate-200/50 dark:border-slate-700/50 ${overlay || ''}`}
            >
              <div className="flex items-center gap-4 flex-1 min-w-0">
                <div className="w-16 flex-shrink-0">
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{day.dayName}</p>
                </div>
                <div className="text-2xl flex-shrink-0">{getWeatherIcon(day.condition)}</div>
              </div>

              <div className="flex items-center justify-end gap-6 flex-shrink-0">
                <div className="text-right">
                  <p className={`text-xs ${accentColor} mb-1 font-semibold`}>TEMPERATUR</p>
                  <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                    {formatTemperature(day.tempMin, tempUnit)} — {formatTemperature(day.tempMax, tempUnit)}
                  </p>
                </div>

                {day.precipitationProbability > 10 && (
                  <div className="text-right">
                    <p className={`text-xs ${accentColor} mb-1 font-semibold`}>REG.</p>
                    <p className={`text-sm font-medium ${accentColor}`}>{day.precipitationProbability}%</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
