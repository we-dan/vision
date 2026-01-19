export type TemperatureUnit = "C" | "F";
export type WindSpeedUnit = "m/s" | "km/h" | "mph";
export type ThemeMode = "light" | "dark" | "system";

export interface AppSettings {
  temperatureUnit: TemperatureUnit;
  windSpeedUnit: WindSpeedUnit;
  theme: ThemeMode;
}

export const DEFAULT_SETTINGS: AppSettings = {
  temperatureUnit: "C",
  windSpeedUnit: "m/s",
  theme: "system",
};
