/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  CloudSun,
  Compass,
  Terminal,
  Bookmark,
  BookmarkCheck,
  Globe2,
  Sparkles,
  Info
} from 'lucide-react';
import {
  FetchLogEntry,
  GeoLocationResult,
  TemperatureUnit,
  WeatherData
} from './types/weather';
import {
  fetchWeatherData,
  reverseGeocodeCoordinates,
  subscribeToFetchLogs
} from './services/weatherApi';
import { SearchBar, POPULAR_CITIES } from './components/SearchBar';
import { CurrentWeatherHero } from './components/CurrentWeatherHero';
import { HourlyForecast } from './components/HourlyForecast';
import { DailyForecast } from './components/DailyForecast';
import { WeatherMetricsGrid } from './components/WeatherMetricsGrid';
import { LoadingSkeleton } from './components/LoadingSkeleton';
import { ErrorAlert } from './components/ErrorAlert';
import { AsyncApiInspector } from './components/AsyncApiInspector';

interface LocationItem {
  name: string;
  country?: string;
  country_code?: string;
  region?: string;
  latitude: number;
  longitude: number;
  timezone?: string;
}

// Initial default location: Tokyo, Japan
const DEFAULT_LOCATION: LocationItem = {
  name: 'Tokyo',
  country: 'Japan',
  country_code: 'JP',
  latitude: 35.6762,
  longitude: 139.6503,
  timezone: 'Asia/Tokyo'
};

export default function App() {
  const [selectedLocation, setSelectedLocation] = useState(DEFAULT_LOCATION);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [geoNotice, setGeoNotice] = useState<string | null>(null);

  // Settings
  const [tempUnit, setTempUnit] = useState<TemperatureUnit>(() => {
    try {
      return (localStorage.getItem('weather_temp_unit') as TemperatureUnit) || 'celsius';
    } catch {
      return 'celsius';
    }
  });

  // Saved / Bookmarked Cities
  const [favorites, setFavorites] = useState<typeof DEFAULT_LOCATION[]>(() => {
    try {
      const saved = localStorage.getItem('weather_favorites');
      return saved
        ? JSON.parse(saved)
        : [
            { name: 'Tokyo', country: 'Japan', country_code: 'JP', latitude: 35.6762, longitude: 139.6503 },
            { name: 'London', country: 'United Kingdom', country_code: 'GB', latitude: 51.5074, longitude: -0.1278 },
            { name: 'New York', country: 'United States', country_code: 'US', latitude: 40.7128, longitude: -74.006 }
          ];
    } catch {
      return [];
    }
  });

  // Async API Inspector state
  const [fetchLogs, setFetchLogs] = useState<FetchLogEntry[]>([]);
  const [isInspectorOpen, setIsInspectorOpen] = useState(false);
  const [simulatedDelay, setSimulatedDelay] = useState<number>(0);
  const [simulateFailure, setSimulateFailure] = useState<boolean>(false);

  const abortControllerRef = useRef<AbortController | null>(null);

  // Subscribe to fetch logger
  useEffect(() => {
    const unsubscribe = subscribeToFetchLogs((newEntry) => {
      setFetchLogs((prev) => {
        const existingIndex = prev.findIndex((item) => item.id === newEntry.id);
        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = newEntry;
          return updated;
        }
        return [newEntry, ...prev].slice(0, 50); // keep recent 50
      });
    });
    return () => unsubscribe();
  }, []);

  // Save temperature unit preference
  const handleToggleUnit = (unit: TemperatureUnit) => {
    setTempUnit(unit);
    try {
      localStorage.setItem('weather_temp_unit', unit);
    } catch {}
  };

  // Toggle favorite city
  const isCurrentFavorite = favorites.some(
    (f) =>
      Math.abs(f.latitude - selectedLocation.latitude) < 0.05 &&
      Math.abs(f.longitude - selectedLocation.longitude) < 0.05
  );

  const toggleFavorite = () => {
    let updated: typeof DEFAULT_LOCATION[];
    if (isCurrentFavorite) {
      updated = favorites.filter(
        (f) =>
          Math.abs(f.latitude - selectedLocation.latitude) >= 0.05 ||
          Math.abs(f.longitude - selectedLocation.longitude) >= 0.05
      );
    } else {
      updated = [...favorites, selectedLocation];
    }
    setFavorites(updated);
    try {
      localStorage.setItem('weather_favorites', JSON.stringify(updated));
    } catch {}
  };

  // Primary Asynchronous Weather Data Fetcher
  const loadWeather = useCallback(
    async (
      loc: typeof DEFAULT_LOCATION,
      options?: { isRefresh?: boolean }
    ) => {
      // Cancel any ongoing fetch to avoid race conditions
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      const controller = new AbortController();
      abortControllerRef.current = controller;

      if (options?.isRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setError(null);

      try {
        const data = await fetchWeatherData(
          {
            name: loc.name,
            latitude: loc.latitude,
            longitude: loc.longitude,
            country: loc.country,
            country_code: loc.country_code,
            timezone: loc.timezone
          },
          {
            signal: controller.signal,
            tempUnit,
            simulatedDelayMs: simulatedDelay,
            simulateFailure: simulateFailure
          }
        );

        setWeatherData(data);
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'An error occurred while fetching weather data.');
        }
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [tempUnit, simulatedDelay, simulateFailure]
  );

  // Load weather when selectedLocation changes or simulation settings change
  useEffect(() => {
    loadWeather(selectedLocation);
  }, [selectedLocation, loadWeather]);

  // Handle city selection from search or quick buttons
  const handleSelectCity = (city: {
    name: string;
    latitude: number;
    longitude: number;
    country?: string;
    country_code?: string;
    region?: string;
    timezone?: string;
  }) => {
    setGeoNotice(null);
    setSelectedLocation({
      name: city.name,
      country: city.country,
      country_code: city.country_code,
      latitude: city.latitude,
      longitude: city.longitude,
      timezone: city.timezone
    });
  };

  // Handle browser Geolocation
  const handleRequestCurrentLocation = () => {
    if (!navigator.geolocation) {
      setGeoNotice('Geolocation is not supported by your browser.');
      return;
    }

    setIsLocating(true);
    setGeoNotice(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;

        try {
          // Asynchronously reverse-geocode coordinates to a city name
          const geoInfo = await reverseGeocodeCoordinates(lat, lon);
          setSelectedLocation({
            name: geoInfo.name,
            country: geoInfo.country,
            country_code: geoInfo.country_code,
            latitude: lat,
            longitude: lon,
            timezone: undefined
          });
          setGeoNotice(null);
        } catch (err: any) {
          setSelectedLocation({
            name: `Location (${lat.toFixed(2)}°, ${lon.toFixed(2)}°)`,
            latitude: lat,
            longitude: lon
          });
        } finally {
          setIsLocating(false);
        }
      },
      (error) => {
        setIsLocating(false);
        if (error.code === error.PERMISSION_DENIED) {
          setGeoNotice('Location permission was denied. You can search any city by name.');
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          setGeoNotice('Location information is unavailable. Try searching by city name.');
        } else {
          setGeoNotice('Location request timed out. Please try again or search manually.');
        }
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col pb-24 selection:bg-sky-500/30 selection:text-sky-200">
      {/* Top Navigation Bar */}
      <header className="border-b border-slate-800/80 bg-slate-950/80 sticky top-0 z-30 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Logo / Brand */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-sky-500/20 text-white">
              <CloudSun className="w-5 h-5" />
            </div>
            <div>
              <span className="font-heading font-bold text-base sm:text-lg text-white tracking-tight block leading-tight">
                SkyPulse Live
              </span>
              <span className="text-[11px] text-slate-400 font-mono hidden sm:block">
                Real-Time Weather & Fetch API
              </span>
            </div>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Unit Toggle */}
            <div className="flex items-center p-0.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono">
              <button
                type="button"
                onClick={() => handleToggleUnit('celsius')}
                className={`px-2.5 py-1 rounded-md transition-all ${
                  tempUnit === 'celsius'
                    ? 'bg-sky-500 text-white font-bold shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                °C
              </button>
              <button
                type="button"
                onClick={() => handleToggleUnit('fahrenheit')}
                className={`px-2.5 py-1 rounded-md transition-all ${
                  tempUnit === 'fahrenheit'
                    ? 'bg-sky-500 text-white font-bold shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                °F
              </button>
            </div>

            {/* Favorite City Bookmark Button */}
            <button
              type="button"
              onClick={toggleFavorite}
              title={isCurrentFavorite ? 'Remove from saved cities' : 'Save city to favorites'}
              className={`p-2 rounded-lg border text-xs transition-colors flex items-center gap-1.5 ${
                isCurrentFavorite
                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {isCurrentFavorite ? (
                <BookmarkCheck className="w-4 h-4 text-amber-400" />
              ) : (
                <Bookmark className="w-4 h-4" />
              )}
              <span className="hidden md:inline">
                {isCurrentFavorite ? 'Saved' : 'Save'}
              </span>
            </button>

            {/* Open Async Inspector Button */}
            <button
              type="button"
              onClick={() => setIsInspectorOpen(!isInspectorOpen)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 text-xs font-medium transition-colors"
            >
              <Terminal className="w-3.5 h-3.5 text-sky-400" />
              <span className="hidden sm:inline">Inspect API</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 w-full pt-6 md:pt-8 flex-1 space-y-6">
        {/* Search & Suggestions Bar */}
        <section aria-label="City Search">
          <SearchBar
            onSelectCity={handleSelectCity}
            onRequestCurrentLocation={handleRequestCurrentLocation}
            isLocating={isLocating}
            isLoadingWeather={isLoading}
          />

          {/* Geolocation Notice / Feedback */}
          {geoNotice && (
            <div className="max-w-2xl mx-auto mt-2 p-2.5 rounded-lg bg-amber-950/40 border border-amber-800/50 text-amber-300 text-xs flex items-center gap-2">
              <Info className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{geoNotice}</span>
            </div>
          )}

          {/* Saved Cities Ribbon (if available) */}
          {favorites.length > 0 && (
            <div className="max-w-2xl mx-auto mt-3 flex items-center gap-2 overflow-x-auto pb-1 text-xs">
              <span className="text-slate-500 text-[11px] uppercase font-semibold flex items-center gap-1 shrink-0">
                <Bookmark className="w-3 h-3 text-amber-400" /> Saved:
              </span>
              {favorites.map((fav) => (
                <button
                  key={`${fav.name}-${fav.latitude}`}
                  type="button"
                  onClick={() => handleSelectCity(fav)}
                  className={`px-2.5 py-1 rounded-md border text-xs shrink-0 transition-colors ${
                    selectedLocation.name === fav.name
                      ? 'bg-sky-500/20 border-sky-500/40 text-sky-200'
                      : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  {fav.name} {fav.country_code ? `(${fav.country_code})` : ''}
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Dynamic Weather Content or Skeleton or Error */}
        {isLoading && !weatherData ? (
          <LoadingSkeleton />
        ) : error ? (
          <ErrorAlert
            message={error}
            onRetry={() => loadWeather(selectedLocation)}
            onSelectCity={handleSelectCity}
          />
        ) : weatherData ? (
          <div className="space-y-6">
            {/* 1. Hero Weather Card */}
            <CurrentWeatherHero
              weather={weatherData}
              unit={tempUnit}
              onRefresh={() => loadWeather(selectedLocation, { isRefresh: true })}
              isRefreshing={isRefreshing}
            />

            {/* 2. 24-Hour Hourly Timeline */}
            <HourlyForecast
              hourly={weatherData.hourly}
              unit={tempUnit}
            />

            {/* 3. 5-to-7 Day Daily Forecast & Weather Highlights */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Daily Forecast (5 cols on desktop) */}
              <div className="lg:col-span-5">
                <DailyForecast
                  daily={weatherData.daily}
                  unit={tempUnit}
                />
              </div>

              {/* Weather Metrics Grid (7 cols on desktop) */}
              <div className="lg:col-span-7">
                <WeatherMetricsGrid
                  current={weatherData.current}
                  todayDaily={weatherData.daily[0]}
                  unit={tempUnit}
                />
              </div>
            </div>
          </div>
        ) : null}

        {/* Educational Async Mastery Callout */}
        <section className="mt-10 rounded-2xl border border-slate-800/80 bg-slate-900/40 p-5 md:p-6 backdrop-blur-sm">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-400">
                <Sparkles className="w-4 h-4" />
                <span>Asynchronous Fetch API Architecture</span>
              </div>
              <p className="text-xs md:text-sm text-slate-400 max-w-2xl leading-relaxed">
                This dashboard communicates asynchronously with Open-Meteo REST endpoints using native <code className="text-sky-300 font-mono px-1 py-0.5 bg-slate-800 rounded">fetch()</code> and <code className="text-sky-300 font-mono px-1 py-0.5 bg-slate-800 rounded">async/await</code>. In-flight requests are managed via <code className="text-sky-300 font-mono px-1 py-0.5 bg-slate-800 rounded">AbortController</code>, preventing race conditions during fast typing.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsInspectorOpen(true)}
              className="px-4 py-2 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-sky-300 text-xs font-semibold transition-colors shrink-0 flex items-center gap-2"
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>Open Network Inspector</span>
            </button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="mt-12 border-t border-slate-800/80 py-6 text-center text-xs text-slate-500">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>
            Live Weather Dashboard · Powered by Open-Meteo Global Forecasting API
          </p>
          <p className="flex items-center gap-1.5 text-slate-400">
            <Globe2 className="w-3.5 h-3.5 text-sky-400" />
            <span>Real-time WMO Meteorological Standard</span>
          </p>
        </div>
      </footer>

      {/* Educational Async API Inspector Drawer */}
      <AsyncApiInspector
        logs={fetchLogs}
        onClearLogs={() => setFetchLogs([])}
        simulatedDelay={simulatedDelay}
        onSetSimulatedDelay={setSimulatedDelay}
        simulateFailure={simulateFailure}
        onToggleSimulateFailure={() => setSimulateFailure(!simulateFailure)}
        isOpen={isInspectorOpen}
        onToggleOpen={() => setIsInspectorOpen(!isInspectorOpen)}
      />
    </div>
  );
}
