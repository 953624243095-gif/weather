import React, { useState, useEffect } from 'react';
import {
  MapPin,
  RefreshCw,
  ArrowUp,
  ArrowDown,
  Droplets,
  Wind,
  Eye,
  Clock
} from 'lucide-react';
import { TemperatureUnit, WeatherData } from '../types/weather';
import { getWeatherCondition, celsiusToFahrenheit, kmhToMph } from '../utils/weatherCodes';
import { WeatherIcon } from './WeatherIcon';

interface CurrentWeatherHeroProps {
  weather: WeatherData;
  unit: TemperatureUnit;
  onRefresh: () => void;
  isRefreshing: boolean;
}

export const CurrentWeatherHero: React.FC<CurrentWeatherHeroProps> = ({
  weather,
  unit,
  onRefresh,
  isRefreshing
}) => {
  const [currentTimeStr, setCurrentTimeStr] = useState('');

  const current = weather.current;
  const isDay = Boolean(current.is_day);
  const condition = getWeatherCondition(current.weather_code, isDay);
  const todayDaily = weather.daily[0];

  // Dynamic temperature display
  const displayTemp = unit === 'fahrenheit' ? celsiusToFahrenheit(current.temperature) : current.temperature;
  const displayApparent = unit === 'fahrenheit' ? celsiusToFahrenheit(current.apparent_temperature) : current.apparent_temperature;
  const displayMax = todayDaily ? (unit === 'fahrenheit' ? celsiusToFahrenheit(todayDaily.temp_max) : todayDaily.temp_max) : null;
  const displayMin = todayDaily ? (unit === 'fahrenheit' ? celsiusToFahrenheit(todayDaily.temp_min) : todayDaily.temp_min) : null;
  const displayWindSpeed = unit === 'fahrenheit' ? `${kmhToMph(current.wind_speed)} mph` : `${current.wind_speed} km/h`;

  // Update clock every second
  useEffect(() => {
    const updateTime = () => {
      try {
        const date = new Date();
        const timeFormatted = new Intl.DateTimeFormat('en-US', {
          timeZone: weather.location.timezone && weather.location.timezone !== 'auto' ? weather.location.timezone : undefined,
          weekday: 'short',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true
        }).format(date);
        setCurrentTimeStr(timeFormatted);
      } catch {
        setCurrentTimeStr(new Date().toLocaleTimeString());
      }
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [weather.location.timezone]);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/80 p-6 md:p-8 backdrop-blur-xl shadow-xl transition-all">
      {/* Ambient Atmospheric Glow */}
      <div
        className="absolute -top-24 -right-24 w-96 h-96 rounded-full blur-3xl pointer-events-none opacity-40 transition-colors duration-700"
        style={{ backgroundColor: condition.theme.glowColor }}
      />
      <div
        className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full blur-3xl pointer-events-none opacity-20 transition-colors duration-700"
        style={{ backgroundColor: condition.theme.glowColor }}
      />

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        {/* Left Column: Location, Time & Main Condition */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 text-sky-400 font-medium text-xs tracking-wider uppercase">
              <MapPin className="w-3.5 h-3.5" />
              <span>Live Weather</span>
            </span>
            <span className="text-slate-600">·</span>
            <span className="text-xs text-slate-400 flex items-center gap-1">
              <Clock className="w-3 h-3 text-slate-500" />
              <span>{currentTimeStr || 'Current Time'}</span>
            </span>
          </div>

          <div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white flex items-center gap-2">
              <span>{weather.location.name}</span>
              {weather.location.country_code && (
                <span className="text-base font-mono font-medium px-2 py-0.5 rounded bg-slate-800/80 text-slate-300 align-middle">
                  {weather.location.country_code}
                </span>
              )}
            </h1>
            {(weather.location.region || weather.location.country) && (
              <p className="text-sm md:text-base text-slate-400 mt-1">
                {[weather.location.region, weather.location.country].filter(Boolean).join(', ')}
              </p>
            )}
          </div>

          {/* Condition summary */}
          <div className="pt-2 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-slate-800/80 border border-slate-700/60 shadow-sm flex items-center justify-center">
              <WeatherIcon code={current.weather_code} isDay={isDay} size={32} />
            </div>
            <div>
              <div className="text-lg font-semibold text-slate-100 flex items-center gap-2">
                <span>{condition.label}</span>
              </div>
              <p className="text-xs text-slate-400 max-w-sm">{condition.description}</p>
            </div>
          </div>
        </div>

        {/* Right Column: Hero Temperature, High/Low, Refresh */}
        <div className="flex flex-col sm:flex-row md:flex-col items-start md:items-end justify-between gap-4 border-t md:border-t-0 border-slate-800/80 pt-4 md:pt-0">
          <div className="flex items-baseline gap-2">
            <span className="text-6xl sm:text-7xl lg:text-8xl font-bold tracking-tighter text-white font-mono tabular-nums">
              {displayTemp}
            </span>
            <span className="text-3xl sm:text-4xl font-light text-sky-400">
              °{unit === 'celsius' ? 'C' : 'F'}
            </span>
          </div>

          <div className="space-y-1.5 text-xs text-slate-300">
            <div className="flex items-center gap-3">
              <span className="text-slate-400">Feels like</span>
              <span className="font-semibold text-slate-100 font-mono">
                {displayApparent}°{unit === 'celsius' ? 'C' : 'F'}
              </span>
            </div>

            {displayMax !== null && displayMin !== null && (
              <div className="flex items-center gap-3">
                <span className="flex items-center text-rose-400 font-mono font-medium">
                  <ArrowUp className="w-3.5 h-3.5 mr-0.5" />
                  {displayMax}°
                </span>
                <span className="text-slate-600">/</span>
                <span className="flex items-center text-sky-400 font-mono font-medium">
                  <ArrowDown className="w-3.5 h-3.5 mr-0.5" />
                  {displayMin}°
                </span>
              </div>
            )}
          </div>

          {/* Quick Metrics & Refresh */}
          <div className="flex items-center gap-3 pt-2">
            <div className="flex items-center gap-1.5 text-xs text-slate-400 bg-slate-800/50 px-2.5 py-1 rounded-md border border-slate-700/50">
              <Droplets className="w-3.5 h-3.5 text-sky-400" />
              <span>{current.humidity}%</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-400 bg-slate-800/50 px-2.5 py-1 rounded-md border border-slate-700/50">
              <Wind className="w-3.5 h-3.5 text-teal-400" />
              <span>{displayWindSpeed}</span>
            </div>

            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="p-1.5 text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-700 border border-slate-700/60 rounded-md transition-all disabled:opacity-50"
              title="Refresh live weather data"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-sky-400' : ''}`} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
