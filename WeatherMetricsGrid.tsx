import React from 'react';
import {
  Sun,
  Droplets,
  Wind,
  Gauge,
  Sunrise,
  Sunset,
  Thermometer,
  Compass
} from 'lucide-react';
import { CurrentWeather, DailyForecastItem, TemperatureUnit } from '../types/weather';
import {
  getUvLevel,
  getHumidityDescription,
  getWindDirection,
  celsiusToFahrenheit,
  kmhToMph
} from '../utils/weatherCodes';

interface WeatherMetricsGridProps {
  current: CurrentWeather;
  todayDaily?: DailyForecastItem;
  unit: TemperatureUnit;
}

export const WeatherMetricsGrid: React.FC<WeatherMetricsGridProps> = ({
  current,
  todayDaily,
  unit
}) => {
  const uvInfo = getUvLevel(current.uv_index);
  const humidityDesc = getHumidityDescription(current.humidity);
  const windDir = getWindDirection(current.wind_direction);

  const displayWindSpeed =
    unit === 'fahrenheit' ? `${kmhToMph(current.wind_speed)} mph` : `${current.wind_speed} km/h`;

  const displayApparent =
    unit === 'fahrenheit'
      ? celsiusToFahrenheit(current.apparent_temperature)
      : current.apparent_temperature;
  const displayActual =
    unit === 'fahrenheit' ? celsiusToFahrenheit(current.temperature) : current.temperature;

  const tempDiff = displayApparent - displayActual;
  const feelExplanation =
    tempDiff > 1
      ? 'Humidity makes it feel warmer'
      : tempDiff < -1
      ? 'Wind chill makes it feel colder'
      : 'Similar to the actual temperature';

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {/* 1. UV Index */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 backdrop-blur-md flex flex-col justify-between">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="flex items-center gap-1.5 font-medium uppercase tracking-wider">
            <Sun className="w-4 h-4 text-amber-400" />
            UV Index
          </span>
          <span className={`font-semibold ${uvInfo.color}`}>{uvInfo.label}</span>
        </div>

        <div className="my-3">
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-bold text-white font-mono">{current.uv_index}</span>
            <span className="text-xs text-slate-500 font-mono">/ 11+</span>
          </div>

          {/* UV Meter */}
          <div className="w-full bg-slate-800 h-2 rounded-full mt-2 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-400 via-amber-400 via-rose-500 to-purple-500 rounded-full"
              style={{ width: `${Math.min(100, (current.uv_index / 11) * 100)}%` }}
            />
          </div>
        </div>

        <p className="text-xs text-slate-400 leading-relaxed">{uvInfo.advice}</p>
      </div>

      {/* 2. Wind & Direction */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 backdrop-blur-md flex flex-col justify-between">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="flex items-center gap-1.5 font-medium uppercase tracking-wider">
            <Wind className="w-4 h-4 text-teal-400" />
            Wind & Direction
          </span>
          <span className="font-mono text-slate-300">{windDir} ({current.wind_direction}°)</span>
        </div>

        <div className="my-3 flex items-center justify-between">
          <div>
            <span className="text-3xl font-bold text-white font-mono">{displayWindSpeed}</span>
            <p className="text-xs text-slate-400 mt-1">Surface 10m breeze</p>
          </div>

          {/* Wind Compass Indicator */}
          <div className="relative w-12 h-12 rounded-full border border-slate-700 bg-slate-800/80 flex items-center justify-center shadow-inner">
            <div
              className="transition-transform duration-500 text-teal-400"
              style={{ transform: `rotate(${current.wind_direction}deg)` }}
            >
              <Compass className="w-6 h-6" />
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-400">
          Max gust today: {todayDaily ? `${unit === 'fahrenheit' ? kmhToMph(todayDaily.wind_speed_max) : todayDaily.wind_speed_max} ${unit === 'fahrenheit' ? 'mph' : 'km/h'}` : 'N/A'}
        </p>
      </div>

      {/* 3. Humidity */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 backdrop-blur-md flex flex-col justify-between">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="flex items-center gap-1.5 font-medium uppercase tracking-wider">
            <Droplets className="w-4 h-4 text-sky-400" />
            Humidity
          </span>
          <span className="font-mono text-sky-300">{current.humidity}%</span>
        </div>

        <div className="my-3">
          <span className="text-3xl font-bold text-white font-mono">{current.humidity}%</span>
          <div className="w-full bg-slate-800 h-2 rounded-full mt-2 overflow-hidden">
            <div
              className="h-full bg-sky-400 rounded-full transition-all"
              style={{ width: `${current.humidity}%` }}
            />
          </div>
        </div>

        <p className="text-xs text-slate-400">{humidityDesc}</p>
      </div>

      {/* 4. Feels Like */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 backdrop-blur-md flex flex-col justify-between">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="flex items-center gap-1.5 font-medium uppercase tracking-wider">
            <Thermometer className="w-4 h-4 text-rose-400" />
            Apparent Temperature
          </span>
        </div>

        <div className="my-3">
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-white font-mono">{displayApparent}°</span>
            <span className="text-xs text-slate-400">Actual: {displayActual}°</span>
          </div>
        </div>

        <p className="text-xs text-slate-400">{feelExplanation}</p>
      </div>

      {/* 5. Surface Pressure */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 backdrop-blur-md flex flex-col justify-between">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="flex items-center gap-1.5 font-medium uppercase tracking-wider">
            <Gauge className="w-4 h-4 text-indigo-400" />
            Air Pressure
          </span>
          <span className="font-mono text-indigo-300">
            {current.surface_pressure > 1013 ? 'High' : 'Low'}
          </span>
        </div>

        <div className="my-3">
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-bold text-white font-mono">{current.surface_pressure}</span>
            <span className="text-xs text-slate-400 font-mono">hPa</span>
          </div>
        </div>

        <p className="text-xs text-slate-400">
          Standard sea-level pressure is 1,013 hPa.
        </p>
      </div>

      {/* 6. Sunrise & Sunset */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 backdrop-blur-md flex flex-col justify-between">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="flex items-center gap-1.5 font-medium uppercase tracking-wider">
            <Sunrise className="w-4 h-4 text-amber-400" />
            Sun & Solar Cycle
          </span>
        </div>

        <div className="my-3 grid grid-cols-2 gap-3">
          <div className="p-2.5 rounded-xl bg-slate-800/40 border border-slate-800">
            <span className="text-[11px] text-slate-400 flex items-center gap-1 mb-1">
              <Sunrise className="w-3.5 h-3.5 text-amber-400" /> Sunrise
            </span>
            <span className="text-base font-semibold text-slate-100 font-mono">
              {todayDaily ? todayDaily.sunrise : '--:--'}
            </span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-800/40 border border-slate-800">
            <span className="text-[11px] text-slate-400 flex items-center gap-1 mb-1">
              <Sunset className="w-3.5 h-3.5 text-rose-400" /> Sunset
            </span>
            <span className="text-base font-semibold text-slate-100 font-mono">
              {todayDaily ? todayDaily.sunset : '--:--'}
            </span>
          </div>
        </div>

        <p className="text-xs text-slate-400">Calculated for local astronomical horizon.</p>
      </div>
    </div>
  );
};
