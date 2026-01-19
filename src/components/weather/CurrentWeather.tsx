import { CurrentWeather as ICurrentWeather, TemperatureUnit, WindSpeedUnit } from '@/types/weather';
import { formatWindSpeed, formatHumidity, formatPressure, formatPrecipitation, formatRelativeTime } from '@/utils/formatting';
import { getWeatherIcon, getWeatherFeel, getTemperatureGradient, getConditionOverlay, getConditionAccentColor } from '@/utils/weather-conditions';
import { Card } from '@/components/ui/card';
import { Cloud, Wind, Droplets, Gauge, Settings } from 'lucide-react';


interface CurrentWeatherProps {
  data: ICurrentWeather | null;
  lastUpdated: string | null;
  isLoading: boolean;
  isSyncing: boolean;
  isOnline: boolean;
  tempUnit: TemperatureUnit;
  windUnit: WindSpeedUnit;
  onRefresh: () => void;
  onOpenSettings: () => void;
}

export function CurrentWeather({
  data,
  lastUpdated,
  isLoading,
  isSyncing,
  isOnline,
  windUnit,
  onRefresh,
  onOpenSettings,
}: CurrentWeatherProps) {
  if (isLoading && !data) {
    return (
      <Card className="bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 border-0 shadow-md p-6 mb-6 animate-pulse">
        <div className="space-y-4">
          <div className="h-10 bg-slate-300 dark:bg-slate-700 rounded w-32"></div>
          <div className="h-40 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto w-40"></div>
          <div className="grid grid-cols-2 gap-4">
            <div className="h-8 bg-slate-300 dark:bg-slate-700 rounded"></div>
            <div className="h-8 bg-slate-300 dark:bg-slate-700 rounded"></div>
          </div>
        </div>
      </Card>
    );
  }

  if (!data) {
    return (
      <Card className="bg-gradient-to-br from-red-100 to-orange-100 dark:from-red-950 dark:to-orange-950 border-0 shadow-md p-6 mb-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-xl font-semibold text-red-900 dark:text-red-100 mb-2">Kunde inte hämta väder</h2>
            <p className="text-red-700 dark:text-red-300">Kontrollera din internetanslutning och försök igen.</p>
          </div>
          <button
            onClick={onRefresh}
            disabled={!isOnline}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-slate-400 text-white rounded-lg transition-colors"
          >
            Försök igen
          </button>
        </div>
      </Card>
    );
  }

  const feel = getWeatherFeel(data.temperature, data.condition);
  const gradient = getTemperatureGradient(feel);
  const overlay = getConditionOverlay(data.condition);
  const accentColor = getConditionAccentColor(data.condition);

  return (
    <Card className={`bg-gradient-to-br ${gradient} border-0 shadow-lg p-6 mb-6 ${overlay || ''}`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-4xl font-light text-slate-900 dark:text-slate-100 mb-1">⛅ Göteborg</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {lastUpdated ? `Uppdaterad ${formatRelativeTime(lastUpdated)}` : 'Hämtar väder...'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenSettings}
            className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
            aria-label="Inställningar"
          >
            <Settings className="w-6 h-6 text-slate-700 dark:text-slate-300" />
          </button>
          <button
            onClick={onRefresh}
            disabled={isSyncing}
            className={`p-2 rounded-lg transition-transform ${
              isSyncing ? 'animate-spin' : 'hover:bg-slate-200 dark:hover:bg-slate-700'
            } disabled:cursor-not-allowed`}
            aria-label="Uppdatera väder"
          >
            <svg className="w-6 h-6 text-slate-700 dark:text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
        </div>
      </div>

      {/* Main Weather - Circular Design */}
      <div className="flex flex-col items-center justify-center gap-6 mb-8">
        <div className={`w-48 h-48 rounded-full flex flex-col items-center justify-center bg-gradient-to-br ${gradient} border-4 border-white/40 dark:border-white/20 shadow-2xl`}>
          <span className="text-7xl font-light text-slate-900 dark:text-white">{data.temperature.toFixed(0)}°</span>
          <span className="text-2xl font-light text-slate-700 dark:text-slate-300">{data.feelsLike?.toFixed(0) || data.temperature.toFixed(0)}°</span>
        </div>
        <div className="text-5xl">{getWeatherIcon(data.condition)}</div>
      </div>

      {/* Description */}
      <p className="text-xl text-slate-700 dark:text-slate-300 mb-6 font-light">
        {data.description || 'Väder från SMHI'}
        {data.windSpeed > 0 && <>, lätt vind från väst</>}
      </p>

      {/* Status Badges */}
      {!isOnline && (
        <div className="mb-6 p-3 bg-orange-100 dark:bg-orange-900/20 border-l-4 border-orange-500 rounded">
          <p className="text-sm text-orange-700 dark:text-orange-300">🔴 Offline — visar senaste data från {lastUpdated ? formatRelativeTime(lastUpdated) : 'okänd tid'}</p>
        </div>
      )}

      {/* Details Grid - Semantic Colors */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white/70 dark:bg-slate-700/40 backdrop-blur rounded-lg p-4 border border-white/50 dark:border-slate-600/30">
          <div className="flex items-center gap-2 mb-2">
            <Wind className={`w-5 h-5 ${accentColor}`} />
            <span className="text-xs text-slate-600 dark:text-slate-400 uppercase font-semibold">Vind</span>
          </div>
          <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">{formatWindSpeed(data.windSpeed, windUnit)}</p>
        </div>

        <div className="bg-white/70 dark:bg-slate-700/40 backdrop-blur rounded-lg p-4 border border-white/50 dark:border-slate-600/30">
          <div className="flex items-center gap-2 mb-2">
            <Droplets className={`w-5 h-5 ${accentColor}`} />
            <span className="text-xs text-slate-600 dark:text-slate-400 uppercase font-semibold">Fukt</span>
          </div>
          <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">{formatHumidity(data.humidity)}</p>
        </div>

        <div className="bg-white/70 dark:bg-slate-700/40 backdrop-blur rounded-lg p-4 border border-white/50 dark:border-slate-600/30">
          <div className="flex items-center gap-2 mb-2">
            <Cloud className={`w-5 h-5 ${accentColor}`} />
            <span className="text-xs text-slate-600 dark:text-slate-400 uppercase font-semibold">Reg</span>
          </div>
          <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">{formatPrecipitation(data.precipitation)}</p>
        </div>

        <div className="bg-white/70 dark:bg-slate-700/40 backdrop-blur rounded-lg p-4 border border-white/50 dark:border-slate-600/30">
          <div className="flex items-center gap-2 mb-2">
            <Gauge className={`w-5 h-5 ${accentColor}`} />
            <span className="text-xs text-slate-600 dark:text-slate-400 uppercase font-semibold">Tryck</span>
          </div>
          <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">{formatPressure(data.pressure)}</p>
        </div>
      </div>
    </Card>
  );
}
