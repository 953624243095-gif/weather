import React from 'react';
import { AlertTriangle, RefreshCw, Compass } from 'lucide-react';
import { POPULAR_CITIES } from './SearchBar';

interface ErrorAlertProps {
  message: string;
  onRetry: () => void;
  onSelectCity: (city: typeof POPULAR_CITIES[0]) => void;
}

export const ErrorAlert: React.FC<ErrorAlertProps> = ({
  message,
  onRetry,
  onSelectCity
}) => {
  return (
    <div className="rounded-2xl border border-rose-800/60 bg-rose-950/20 p-6 md:p-8 backdrop-blur-md shadow-xl text-center max-w-xl mx-auto my-8">
      <div className="w-12 h-12 rounded-full bg-rose-900/40 border border-rose-700/60 flex items-center justify-center mx-auto mb-4 text-rose-400">
        <AlertTriangle className="w-6 h-6" />
      </div>

      <h3 className="text-lg font-semibold text-rose-200">Unable to Load Weather</h3>
      <p className="text-sm text-rose-300/80 mt-1.5 leading-relaxed">{message}</p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onRetry}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow-lg shadow-rose-900/20 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Try Again</span>
        </button>
      </div>

      <div className="mt-6 pt-5 border-t border-rose-900/40">
        <p className="text-xs text-slate-400 mb-2">Or jump to a popular city:</p>
        <div className="flex flex-wrap justify-center gap-1.5">
          {POPULAR_CITIES.slice(0, 4).map((city) => (
            <button
              key={city.name}
              type="button"
              onClick={() => onSelectCity(city)}
              className="px-2.5 py-1 rounded-md bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white text-xs border border-slate-700/60 transition-colors"
            >
              {city.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
