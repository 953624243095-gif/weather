import {
  DailyForecastItem,
  FetchLogEntry,
  GeoLocationResult,
  HourlyForecastItem,
  TemperatureUnit,
  WeatherData
} from '../types/weather';

// Global listeners for fetch logging (to power the educational Async API Inspector)
type LogListener = (entry: FetchLogEntry) => void;
const logListeners: Set<LogListener> = new Set();

export function subscribeToFetchLogs(listener: LogListener): () => void {
  logListeners.add(listener);
  return () => logListeners.delete(listener);
}

function broadcastLog(entry: FetchLogEntry) {
  logListeners.forEach((listener) => {
    try {
      listener(entry);
    } catch (err) {
      console.error('Error broadcasting fetch log', err);
    }
  });
}

/**
 * Validate city search query before making asynchronous requests
 */
export function validateCityQuery(query: string): { isValid: boolean; error?: string } {
  const trimmed = query.trim();
  if (!trimmed) {
    return { isValid: false, error: 'Please enter a city or location name to search.' };
  }
  if (trimmed.length < 2) {
    return { isValid: false, error: 'Search term must be at least 2 characters long.' };
  }
  // Check for invalid pure symbols
  if (/^[^a-zA-Z0-9\u00C0-\u024F\u1E00-\u1EFF]+$/.test(trimmed)) {
    return { isValid: false, error: 'Please enter a valid city name containing alphabetical letters.' };
  }
  return { isValid: true };
}

/**
 * Asynchronously searches for cities using the Open-Meteo Geocoding API
 */
export async function searchCities(
  query: string,
  options?: { signal?: AbortSignal; simulatedDelayMs?: number }
): Promise<GeoLocationResult[]> {
  const trimmed = query.trim();
  const validation = validateCityQuery(trimmed);
  if (!validation.isValid) {
    throw new Error(validation.error);
  }

  const logId = 'geo_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    trimmed
  )}&count=8&language=en&format=json`;

  const startTime = performance.now();
  const logEntry: FetchLogEntry = {
    id: logId,
    timestamp: new Date().toLocaleTimeString(),
    type: 'geocoding',
    url,
    method: 'GET',
    state: 'pending',
    durationMs: 0
  };
  broadcastLog(logEntry);

  try {
    if (options?.simulatedDelayMs && options.simulatedDelayMs > 0) {
      await new Promise((res) => setTimeout(res, options.simulatedDelayMs));
    }

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'application/json'
      },
      signal: options?.signal
    });

    const duration = Math.round(performance.now() - startTime);

    if (!response.ok) {
      const errText = `Geocoding request failed with status HTTP ${response.status} (${response.statusText})`;
      broadcastLog({
        ...logEntry,
        status: response.status,
        statusText: response.statusText,
        durationMs: duration,
        state: 'error',
        error: errText
      });
      throw new Error(errText);
    }

    const data = await response.json();

    broadcastLog({
      ...logEntry,
      status: response.status,
      statusText: response.statusText,
      durationMs: duration,
      state: 'success',
      responsePayload: data
    });

    if (!data.results || !Array.isArray(data.results)) {
      return [];
    }

    return data.results as GeoLocationResult[];
  } catch (err: any) {
    if (err.name === 'AbortError') {
      // Intentionally aborted (e.g., user continued typing)
      broadcastLog({
        ...logEntry,
        durationMs: Math.round(performance.now() - startTime),
        state: 'error',
        error: 'Fetch operation aborted by client.'
      });
      throw err;
    }

    const duration = Math.round(performance.now() - startTime);
    const errorMessage =
      !navigator.onLine
        ? 'Network offline. Please check your internet connection and try again.'
        : err.message || 'An unexpected error occurred while searching for cities.';

    broadcastLog({
      ...logEntry,
      durationMs: duration,
      state: 'error',
      error: errorMessage
    });

    throw new Error(errorMessage);
  }
}

/**
 * Asynchronously fetches full forecast data (current, hourly, 5-to-7 day daily)
 */
export async function fetchWeatherData(
  location: {
    name: string;
    latitude: number;
    longitude: number;
    country?: string;
    country_code?: string;
    region?: string;
    timezone?: string;
    elevation?: number;
  },
  options?: {
    signal?: AbortSignal;
    tempUnit?: TemperatureUnit;
    simulatedDelayMs?: number;
    simulateFailure?: boolean;
  }
): Promise<WeatherData> {
  if (options?.simulateFailure) {
    throw new Error('Simulated network failure triggered for educational testing.');
  }

  const logId = 'wx_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
  const tempUnit = options?.tempUnit || 'celsius';
  const tempUnitParam = tempUnit === 'fahrenheit' ? '&temperature_unit=fahrenheit' : '';

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${
    location.longitude
  }&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,wind_direction_10m,surface_pressure,uv_index&hourly=temperature_2m,weather_code,precipitation_probability,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_sum,wind_speed_10m_max&timezone=auto${tempUnitParam}`;

  const startTime = performance.now();
  const logEntry: FetchLogEntry = {
    id: logId,
    timestamp: new Date().toLocaleTimeString(),
    type: 'weather_forecast',
    url,
    method: 'GET',
    state: 'pending',
    durationMs: 0
  };
  broadcastLog(logEntry);

  try {
    if (options?.simulatedDelayMs && options.simulatedDelayMs > 0) {
      await new Promise((res) => setTimeout(res, options.simulatedDelayMs));
    }

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'application/json'
      },
      signal: options?.signal
    });

    const duration = Math.round(performance.now() - startTime);

    if (!response.ok) {
      const errText = `Weather API error: HTTP ${response.status} (${response.statusText})`;
      broadcastLog({
        ...logEntry,
        status: response.status,
        statusText: response.statusText,
        durationMs: duration,
        state: 'error',
        error: errText
      });
      throw new Error(errText);
    }

    const rawData = await response.json();

    broadcastLog({
      ...logEntry,
      status: response.status,
      statusText: response.statusText,
      durationMs: duration,
      state: 'success',
      responsePayload: {
        current: rawData.current,
        daily_count: rawData.daily?.time?.length,
        hourly_count: rawData.hourly?.time?.length,
        timezone: rawData.timezone
      }
    });

    // Parse Hourly items: take the current hour and next 24-30 hours
    const nowIso = rawData.current?.time || new Date().toISOString();
    const currentHourPrefix = nowIso.slice(0, 13); // e.g., "2026-10-10T22"

    let startIndex = rawData.hourly?.time?.findIndex((t: string) => t.startsWith(currentHourPrefix)) ?? 0;
    if (startIndex < 0) startIndex = 0;

    const hourlySlice: HourlyForecastItem[] = [];
    const maxHourlyItems = 24;
    for (
      let i = startIndex;
      i < Math.min(startIndex + maxHourlyItems, rawData.hourly?.time?.length || 0);
      i++
    ) {
      const timeStr = rawData.hourly.time[i];
      const dateObj = new Date(timeStr);
      const hours = dateObj.getHours();
      const ampm = hours >= 12 ? 'PM' : 'AM';
      const displayHour = hours % 12 === 0 ? 12 : hours % 12;

      hourlySlice.push({
        time: timeStr,
        formattedTime: i === startIndex ? 'Now' : `${displayHour} ${ampm}`,
        timestamp: dateObj.getTime(),
        temperature: Math.round(rawData.hourly.temperature_2m[i]),
        weather_code: rawData.hourly.weather_code[i],
        precipitation_probability: rawData.hourly.precipitation_probability?.[i] ?? 0,
        is_day: Boolean(rawData.hourly.is_day?.[i] ?? 1)
      });
    }

    // Parse Daily forecast items (5 to 7 days)
    const dailyItems: DailyForecastItem[] = [];
    const dailyCount = rawData.daily?.time?.length || 0;
    for (let i = 0; i < dailyCount; i++) {
      const dateStr = rawData.daily.time[i];
      const dateObj = new Date(dateStr + 'T12:00:00'); // avoid timezone shifts
      const isToday = i === 0;

      const dayName = isToday
        ? 'Today'
        : dateObj.toLocaleDateString('en-US', { weekday: 'short' });

      const dateFormatted = dateObj.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      });

      dailyItems.push({
        date: dateStr,
        dayName,
        dateFormatted,
        weather_code: rawData.daily.weather_code[i],
        temp_max: Math.round(rawData.daily.temperature_2m_max[i]),
        temp_min: Math.round(rawData.daily.temperature_2m_min[i]),
        precipitation_sum: Math.round((rawData.daily.precipitation_sum?.[i] ?? 0) * 10) / 10,
        uv_index_max: Math.round((rawData.daily.uv_index_max?.[i] ?? 0) * 10) / 10,
        sunrise: rawData.daily.sunrise?.[i]?.slice(11, 16) || '--:--',
        sunset: rawData.daily.sunset?.[i]?.slice(11, 16) || '--:--',
        wind_speed_max: Math.round(rawData.daily.wind_speed_10m_max?.[i] ?? 0)
      });
    }

    return {
      location: {
        name: location.name,
        region: location.region,
        country: location.country,
        country_code: location.country_code,
        latitude: location.latitude,
        longitude: location.longitude,
        timezone: rawData.timezone || location.timezone || 'auto',
        elevation: rawData.elevation || location.elevation
      },
      current: {
        time: rawData.current.time,
        temperature: Math.round(rawData.current.temperature_2m),
        apparent_temperature: Math.round(rawData.current.apparent_temperature),
        humidity: Math.round(rawData.current.relative_humidity_2m),
        precipitation: rawData.current.precipitation,
        weather_code: rawData.current.weather_code,
        wind_speed: Math.round(rawData.current.wind_speed_10m),
        wind_direction: Math.round(rawData.current.wind_direction_10m),
        surface_pressure: Math.round(rawData.current.surface_pressure),
        uv_index: Math.round((rawData.current.uv_index ?? 0) * 10) / 10,
        is_day: rawData.current.is_day
      },
      hourly: hourlySlice,
      daily: dailyItems,
      fetchedAt: Date.now(),
      units: {
        temperature: tempUnit,
        wind_speed: 'km/h',
        precipitation: 'mm',
        pressure: 'hPa'
      }
    };
  } catch (err: any) {
    if (err.name === 'AbortError') {
      broadcastLog({
        ...logEntry,
        durationMs: Math.round(performance.now() - startTime),
        state: 'error',
        error: 'Forecast fetch aborted.'
      });
      throw err;
    }

    const duration = Math.round(performance.now() - startTime);
    const errorMessage =
      !navigator.onLine
        ? 'No network connection detected. Please verify your connection.'
        : err.message || 'Failed to retrieve live weather data.';

    broadcastLog({
      ...logEntry,
      durationMs: duration,
      state: 'error',
      error: errorMessage
    });

    throw new Error(errorMessage);
  }
}

/**
 * Reverse geocode coordinates to friendly city and country names
 */
export async function reverseGeocodeCoordinates(
  lat: number,
  lon: number,
  signal?: AbortSignal
): Promise<{ name: string; region?: string; country?: string; country_code?: string }> {
  const logId = 'rev_' + Date.now();
  const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`;

  const startTime = performance.now();
  const logEntry: FetchLogEntry = {
    id: logId,
    timestamp: new Date().toLocaleTimeString(),
    type: 'reverse_geocode',
    url,
    method: 'GET',
    state: 'pending',
    durationMs: 0
  };
  broadcastLog(logEntry);

  try {
    const response = await fetch(url, { signal });
    const duration = Math.round(performance.now() - startTime);

    if (!response.ok) {
      throw new Error(`Reverse geocoding HTTP ${response.status}`);
    }

    const data = await response.json();

    const name = data.city || data.locality || data.principalSubdivision || `Location (${lat.toFixed(2)}, ${lon.toFixed(2)})`;
    const region = data.principalSubdivision;
    const country = data.countryName;
    const country_code = data.countryCode;

    broadcastLog({
      ...logEntry,
      status: response.status,
      statusText: response.statusText,
      durationMs: duration,
      state: 'success',
      responsePayload: { name, region, country, country_code }
    });

    return { name, region, country, country_code };
  } catch (err: any) {
    broadcastLog({
      ...logEntry,
      durationMs: Math.round(performance.now() - startTime),
      state: 'error',
      error: err.message || 'Reverse geocoding lookup failed'
    });

    // Fallback gracefully to coordinates representation
    return {
      name: `Location (${lat.toFixed(2)}°, ${lon.toFixed(2)}°)`,
      country: undefined
    };
  }
}
