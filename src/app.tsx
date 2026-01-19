import { useState, useEffect } from 'react';
import { CurrentWeather } from '@/components/weather/CurrentWeather';
import { HourlyForecast } from '@/components/weather/HourlyForecast';
import { DailyForecast } from '@/components/weather/DailyForecast';
import { SettingsModal } from '@/components/weather/SettingsModal';
import { useWeatherData } from '@/hooks/useWeatherData';
import { useSettings } from '@/hooks/useSettings';

export default function App() {
  const [showSettings, setShowSettings] = useState(false);
  const { current, hourly, daily, isLoading, isSyncing, error, lastUpdated, isOnline, refresh } = useWeatherData();
  const { settings, isLoaded, setSettings } = useSettings();

  // Apply dark mode
  useEffect(() => {
    if (!isLoaded) return;

    const html = document.documentElement;
    const theme = settings.darkMode || 'system';
    if (theme === 'system') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      html.classList.toggle('dark', prefersDark);
    } else {
      html.classList.toggle('dark', theme === 'dark');
    }
  }, [settings, isLoaded]);

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900 transition-colors">
      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 py-6">
        {error && (
          <div className="mb-6 p-4 bg-red-100 dark:bg-red-900/20 border border-red-300 dark:border-red-800 rounded-lg">
            <p className="text-red-700 dark:text-red-300 text-sm font-medium">⚠️ {error.message}</p>
          </div>
        )}

        {/* Current Weather */}
        <CurrentWeather
          data={current}
          lastUpdated={lastUpdated}
          isLoading={isLoading}
          isSyncing={isSyncing}
          isOnline={isOnline}
          tempUnit={settings.temperatureUnit}
          windUnit={settings.windSpeedUnit}
          onRefresh={refresh}
          onOpenSettings={() => setShowSettings(true)}
        />

        {/* Hourly Forecast */}
        <HourlyForecast data={hourly} tempUnit={settings.temperatureUnit} windUnit={settings.windSpeedUnit} isLoading={isLoading} />

        {/* Daily Forecast */}
        <DailyForecast data={daily} tempUnit={settings.temperatureUnit} windUnit={settings.windSpeedUnit} isLoading={isLoading} />
      </main>

      {/* Settings Modal */}
      <SettingsModal
        settings={settings}
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        onSettingsChange={setSettings}
      />

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 mt-12">
        <div className="max-w-2xl mx-auto px-4 py-6 text-center">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Väderdata från <a href="https://www.smhi.se" target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 hover:underline">
              SMHI
            </a> • Uppdateras var 30:e minut
          </p>
        </div>
      </footer>
    </div>
  );
}
