import React, { useState } from 'react';
import { Calendar, Droplets, SunMedium } from 'lucide-react';
import { DailyForecastItem, TemperatureUnit } from '../types/weather';
import { WeatherIcon } from './WeatherIcon';
import { getWeatherCondition, celsiusToFahrenheit } from '../utils/weatherCodes';

interface DailyForecastProps {
  daily: DailyForecastItem[];
  unit: TemperatureUnit;
}

export const DailyForecast: React.FC<DailyForecastProps> = ({ daily, unit }) => {
  const [showSevenDays, setShowSevenDays] = useState(false);

  // Compute overall min and max across all days to normalize the temperature bar
  const allMins = daily.map((d) => (unit === 'fahrenheit' ? celsiusToFahrenheit(d.temp_min) : d.temp_min));
  const allMaxs = daily.map((d) => (unit === 'fahrenheit' ? celsiusToFahrenheit(d.temp_max) : d.temp_max));
  const absoluteMin = Math.min(...allMins);
  const absoluteMax = Math.max(...allMaxs);
  const totalRange = Math.max(absoluteMax - absoluteMin, 1);

  const displayList = showSevenDays ? daily : daily.slice(0, 5);

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 backdrop-blur-md">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-sky-400" />
          <h2 className="text-sm font-semibold tracking-wide uppercase text-slate-300">
            {showSevenDays ? '7-Day Forecast' : '5-Day Forecast'}
          </h2>
        </div>

        {daily.length > 5 && (
          <button
            type="button"
            onClick={() => setShowSevenDays(!showSevenDays)}
            className="text-xs font-medium text-sky-400 hover:text-sky-300 transition-colors"
          >
            {showSevenDays ? 'Show 5 Days' : 'Show 7 Days'}
          </button>
        )}
      </div>

      <div className="space-y-3">
        {displayList.map((item, index) => {
          const condition = getWeatherCondition(item.weather_code, true);
          const minTemp = unit === 'fahrenheit' ? celsiusToFahrenheit(item.temp_min) : item.temp_min;
          const maxTemp = unit === 'fahrenheit' ? celsiusToFahrenheit(item.temp_max) : item.temp_max;

          // Temperature range bar calculation
          const leftPercent = Math.max(0, ((minTemp - absoluteMin) / totalRange) * 100);
          const barWidthPercent = Math.max(12, ((maxTemp - minTemp) / totalRange) * 100);

          return (
            <div
              key={item.date}
              className="grid grid-cols-12 items-center gap-2 sm:gap-4 py-2.5 px-3 rounded-xl bg-slate-850/40 hover:bg-slate-800/40 border border-slate-800/60 transition-colors"
            >
              {/* Day & Date */}
              <div className="col-span-4 sm:col-span-3 flex flex-col sm:flex-row sm:items-center sm:gap-2">
                <span className={`text-sm font-semibold ${index === 0 ? 'text-sky-400' : 'text-slate-100'}`}>
                  {item.dayName}
                </span>
                <span className="text-xs text-slate-400 font-normal">
                  {item.dateFormatted}
                </span>
              </div>

              {/* Weather Icon & Condition */}
              <div className="col-span-4 sm:col-span-3 flex items-center gap-2.5">
                <WeatherIcon code={item.weather_code} isDay={true} size={20} />
                <span className="text-xs text-slate-300 truncate hidden sm:inline">
                  {condition.label}
                </span>
                {item.precipitation_sum > 0 && (
                  <span className="text-[11px] text-sky-400 flex items-center gap-0.5 font-mono ml-auto sm:ml-0">
                    <Droplets className="w-3 h-3" />
                    {item.precipitation_sum}mm
                  </span>
                )}
              </div>

              {/* Temp Min, Range Bar, Temp Max */}
              <div className="col-span-4 sm:col-span-6 flex items-center gap-2 justify-end">
                <span className="text-xs font-mono font-medium text-sky-300 w-8 text-right">
                  {minTemp}°
                </span>

                {/* Relative Temperature Bar */}
                <div className="hidden sm:block flex-1 h-2 bg-slate-800 rounded-full relative overflow-hidden">
                  <div
                    className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-sky-400 via-amber-300 to-rose-400"
                    style={{
                      left: `${leftPercent}%`,
                      width: `${barWidthPercent}%`
                    }}
                  />
                </div>

                <span className="text-xs font-mono font-medium text-rose-300 w-8 text-left">
                  {maxTemp}°
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
