import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight, Droplets, Clock } from 'lucide-react';
import { HourlyForecastItem, TemperatureUnit } from '../types/weather';
import { WeatherIcon } from './WeatherIcon';
import { celsiusToFahrenheit } from '../utils/weatherCodes';

interface HourlyForecastProps {
  hourly: HourlyForecastItem[];
  unit: TemperatureUnit;
}

export const HourlyForecast: React.FC<HourlyForecastProps> = ({ hourly, unit }) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const offset = direction === 'left' ? -260 : 260;
      scrollContainerRef.current.scrollBy({ left: offset, behavior: 'smooth' });
    }
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 backdrop-blur-md">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-sky-400" />
          <h2 className="text-sm font-semibold tracking-wide uppercase text-slate-300">
            24-Hour Forecast
          </h2>
        </div>

        {/* Scroll Controls */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => scroll('left')}
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors"
            aria-label="Scroll hourly forecast left"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scroll('right')}
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors"
            aria-label="Scroll hourly forecast right"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Horizontal scroll strip */}
      <div
        ref={scrollContainerRef}
        className="flex items-center gap-3 overflow-x-auto pb-2 pt-1 scroll-smooth no-scrollbar"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {hourly.map((item, index) => {
          const isCurrent = index === 0;
          const displayTemp = unit === 'fahrenheit' ? celsiusToFahrenheit(item.temperature) : item.temperature;

          return (
            <div
              key={item.time}
              className={`flex flex-col items-center justify-between min-w-[76px] py-3 px-2 rounded-xl border transition-all shrink-0 ${
                isCurrent
                  ? 'bg-sky-500/10 border-sky-500/40 shadow-sm shadow-sky-500/5'
                  : 'bg-slate-850/60 border-slate-800/80 hover:border-slate-700/80 hover:bg-slate-800/40'
              }`}
            >
              {/* Time */}
              <span className={`text-xs font-medium ${isCurrent ? 'text-sky-300 font-semibold' : 'text-slate-400'}`}>
                {item.formattedTime}
              </span>

              {/* Icon */}
              <div className="my-2.5">
                <WeatherIcon code={item.weather_code} isDay={item.is_day} size={24} />
              </div>

              {/* Temp */}
              <span className="text-sm font-semibold text-slate-100 font-mono">
                {displayTemp}°
              </span>

              {/* Rain Chance */}
              <div className="mt-2 flex items-center gap-1 text-[11px] text-sky-400/90 font-mono">
                <Droplets className="w-3 h-3" />
                <span>{item.precipitation_probability}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
