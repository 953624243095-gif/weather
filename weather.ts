export type TemperatureUnit = 'celsius' | 'fahrenheit';
export type SpeedUnit = 'kmh' | 'mph';

export interface GeoLocationResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  elevation?: number;
  feature_code?: string;
  country_code?: string;
  country?: string;
  admin1?: string; // State or province
  admin2?: string;
  timezone?: string;
  population?: number;
}

export interface CurrentWeather {
  time: string;
  temperature: number;
  apparent_temperature: number;
  humidity: number;
  precipitation: number;
  weather_code: number;
  wind_speed: number;
  wind_direction: number;
  surface_pressure: number;
  uv_index: number;
  is_day: number;
}

export interface HourlyForecastItem {
  time: string; // ISO string
  formattedTime: string; // e.g. "14:00"
  timestamp: number;
  temperature: number;
  weather_code: number;
  precipitation_probability: number;
  is_day: boolean;
}

export interface DailyForecastItem {
  date: string; // "YYYY-MM-DD"
  dayName: string; // "Monday", "Tue", etc.
  dateFormatted: string; // "Oct 12"
  weather_code: number;
  temp_max: number;
  temp_min: number;
  precipitation_sum: number;
  uv_index_max: number;
  sunrise: string;
  sunset: string;
  wind_speed_max: number;
}

export interface WeatherData {
  location: {
    name: string;
    region?: string;
    country?: string;
    country_code?: string;
    latitude: number;
    longitude: number;
    timezone: string;
    elevation?: number;
  };
  current: CurrentWeather;
  hourly: HourlyForecastItem[];
  daily: DailyForecastItem[];
  fetchedAt: number;
  units: {
    temperature: TemperatureUnit;
    wind_speed: string;
    precipitation: string;
    pressure: string;
  };
}

export interface FetchLogEntry {
  id: string;
  timestamp: string;
  type: 'geocoding' | 'weather_forecast' | 'reverse_geocode';
  url: string;
  method: string;
  status?: number;
  statusText?: string;
  durationMs: number;
  state: 'pending' | 'success' | 'error';
  requestPayload?: any;
  responsePayload?: any;
  error?: string;
}

export interface SearchValidationError {
  field: 'query';
  message: string;
}

export interface FavoriteCity {
  id: string;
  name: string;
  country?: string;
  admin1?: string;
  latitude: number;
  longitude: number;
  addedAt: number;
}
