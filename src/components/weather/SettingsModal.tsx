import { UserSettings, TemperatureUnit, WindSpeedUnit } from '@/types/weather';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';

interface SettingsModalProps {
  settings: UserSettings;
  isOpen: boolean;
  onClose: () => void;
  onSettingsChange: (settings: Partial<UserSettings>) => void;
}

export function SettingsModal({ settings, isOpen, onClose, onSettingsChange }: SettingsModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end md:items-center md:justify-center">
      <div className="bg-white dark:bg-slate-800 w-full md:max-w-md md:rounded-lg rounded-t-2xl shadow-xl md:shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-700 sticky top-0 bg-white dark:bg-slate-800">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Inställningar</h2>
          <button onClick={onClose} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors">
            <X className="w-6 h-6 text-slate-600 dark:text-slate-400" />
          </button>
        </div>

        {/* Settings */}
        <div className="p-6 space-y-8">
          {/* Temperature Unit */}
          <div>
            <label className="block text-sm font-medium text-slate-900 dark:text-slate-100 mb-3">Temperaturenhet</label>
            <div className="space-y-2">
              {['celsius', 'fahrenheit'].map((unit) => (
                <label key={unit} className="flex items-center gap-3 p-3 border border-slate-200 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer transition-colors">
                  <input
                    type="radio"
                    name="tempUnit"
                    value={unit}
                    checked={settings.temperatureUnit === unit}
                    onChange={(e) => onSettingsChange({ temperatureUnit: e.target.value as TemperatureUnit })}
                    className="w-4 h-4"
                  />
                  <span className="text-slate-900 dark:text-slate-100">{unit === 'celsius' ? 'Celsius (°C)' : 'Fahrenheit (°F)'}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Wind Speed Unit */}
          <div>
            <label className="block text-sm font-medium text-slate-900 dark:text-slate-100 mb-3">Vindhastighet</label>
            <div className="space-y-2">
              {[
                { value: 'ms', label: 'Meter per sekund (m/s)' },
                { value: 'kmh', label: 'Kilometer per timme (km/h)' },
                { value: 'mph', label: 'Miles per hour (mph)' },
              ].map(({ value, label }) => (
                <label key={value} className="flex items-center gap-3 p-3 border border-slate-200 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer transition-colors">
                  <input
                    type="radio"
                    name="windUnit"
                    value={value}
                    checked={settings.windSpeedUnit === value}
                    onChange={(e) => onSettingsChange({ windSpeedUnit: e.target.value as WindSpeedUnit })}
                    className="w-4 h-4"
                  />
                  <span className="text-slate-900 dark:text-slate-100">{label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Dark Mode */}
          <div>
            <label className="block text-sm font-medium text-slate-900 dark:text-slate-100 mb-3">Tema</label>
            <div className="space-y-2">
              {[
                { value: 'system', label: 'Systemstandard' },
                { value: 'light', label: 'Ljust läge' },
                { value: 'dark', label: 'Mörkt läge' },
              ].map(({ value, label }) => (
                <label key={value} className="flex items-center gap-3 p-3 border border-slate-200 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer transition-colors">
                  <input
                    type="radio"
                    name="darkMode"
                    value={value}
                    checked={settings.darkMode === value}
                    onChange={(e) => onSettingsChange({ darkMode: e.target.value as any })}
                    className="w-4 h-4"
                  />
                  <span className="text-slate-900 dark:text-slate-100">{label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Language */}
          <div>
            <label className="block text-sm font-medium text-slate-900 dark:text-slate-100 mb-3">Språk</label>
            <div className="space-y-2">
              {[
                { value: 'sv', label: 'Svenska' },
                { value: 'en', label: 'English' },
              ].map(({ value, label }) => (
                <label key={value} className="flex items-center gap-3 p-3 border border-slate-200 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer transition-colors">
                  <input
                    type="radio"
                    name="language"
                    value={value}
                    checked={settings.language === value}
                    onChange={(e) => onSettingsChange({ language: e.target.value as any })}
                    className="w-4 h-4"
                  />
                  <span className="text-slate-900 dark:text-slate-100">{label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* About */}
          <div className="pt-6 border-t border-slate-200 dark:border-slate-700">
            <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">Om appen</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
              Göteborg Weather är en minimalistisk väderapp fokuserad på snabbhet och klarhet. Väderdata kommer från SMHI:s öppna API.
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-500">Version 1.0.0 • Made with ❤️</p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
          <Button onClick={onClose} className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-2">
            Stäng
          </Button>
        </div>
      </div>
    </div>
  );
}
