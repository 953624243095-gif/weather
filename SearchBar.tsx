import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, X, Loader2, History, AlertCircle, Compass } from 'lucide-react';
import { GeoLocationResult } from '../types/weather';
import { searchCities, validateCityQuery } from '../services/weatherApi';

interface SearchBarProps {
  onSelectCity: (city: {
    name: string;
    latitude: number;
    longitude: number;
    country?: string;
    country_code?: string;
    region?: string;
    timezone?: string;
  }) => void;
  onRequestCurrentLocation: () => void;
  isLocating: boolean;
  isLoadingWeather: boolean;
}

export const POPULAR_CITIES = [
  { name: 'Tokyo', country: 'Japan', latitude: 35.6762, longitude: 139.6503, country_code: 'JP' },
  { name: 'New York', country: 'United States', region: 'New York', latitude: 40.7128, longitude: -74.006, country_code: 'US' },
  { name: 'London', country: 'United Kingdom', latitude: 51.5074, longitude: -0.1278, country_code: 'GB' },
  { name: 'Paris', country: 'France', latitude: 48.8566, longitude: 2.3522, country_code: 'FR' },
  { name: 'Sydney', country: 'Australia', region: 'New South Wales', latitude: -33.8688, longitude: 151.2093, country_code: 'AU' },
  { name: 'Dubai', country: 'United Arab Emirates', latitude: 25.2048, longitude: 55.2708, country_code: 'AE' }
];

export const SearchBar: React.FC<SearchBarProps> = ({
  onSelectCity,
  onRequestCurrentLocation,
  isLocating,
  isLoadingWeather
}) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<GeoLocationResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('weather_recent_searches');
      return saved ? JSON.parse(saved) : ['Tokyo', 'London', 'New York'];
    } catch {
      return ['Tokyo', 'London', 'New York'];
    }
  });

  const abortControllerRef = useRef<AbortController | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Debounced search when query changes
  useEffect(() => {
    const trimmed = query.trim();

    if (!trimmed) {
      setSuggestions([]);
      setValidationError(null);
      setIsSearching(false);
      return;
    }

    // Input validation check
    const validation = validateCityQuery(trimmed);
    if (!validation.isValid) {
      setValidationError(validation.error || null);
      setSuggestions([]);
      setIsSearching(false);
      return;
    }

    setValidationError(null);

    // Cancel existing search request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsSearching(true);
    const timeoutId = setTimeout(async () => {
      try {
        const results = await searchCities(trimmed, { signal: controller.signal });
        setSuggestions(results);
        setIsDropdownOpen(true);
        setHighlightedIndex(-1);
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          // If search yielded no results or network failure
          setSuggestions([]);
        }
      } finally {
        setIsSearching(false);
      }
    }, 280);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [query]);

  const saveToRecent = (cityName: string) => {
    try {
      const updated = [cityName, ...recentSearches.filter((item) => item.toLowerCase() !== cityName.toLowerCase())].slice(0, 6);
      setRecentSearches(updated);
      localStorage.setItem('weather_recent_searches', JSON.stringify(updated));
    } catch {
      // localStorage may fail in restricted sandboxes
    }
  };

  const handleSelectResult = (result: GeoLocationResult) => {
    saveToRecent(result.name);
    setQuery('');
    setSuggestions([]);
    setIsDropdownOpen(false);
    setValidationError(null);
    onSelectCity({
      name: result.name,
      latitude: result.latitude,
      longitude: result.longitude,
      country: result.country,
      country_code: result.country_code,
      region: result.admin1,
      timezone: result.timezone
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();

    const validation = validateCityQuery(trimmed);
    if (!validation.isValid) {
      setValidationError(validation.error || 'Please enter a valid city name.');
      return;
    }

    if (suggestions.length > 0) {
      const selected = highlightedIndex >= 0 ? suggestions[highlightedIndex] : suggestions[0];
      handleSelectResult(selected);
      return;
    }

    // Direct search on Enter
    setIsSearching(true);
    try {
      const results = await searchCities(trimmed);
      if (results && results.length > 0) {
        handleSelectResult(results[0]);
      } else {
        setValidationError(`No locations found matching "${trimmed}". Try another city name.`);
      }
    } catch (err: any) {
      setValidationError(err.message || 'Failed to search for city.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isDropdownOpen || suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
    } else if (e.key === 'Escape') {
      setIsDropdownOpen(false);
    }
  };

  const handlePopularCityClick = (city: typeof POPULAR_CITIES[0]) => {
    saveToRecent(city.name);
    setQuery('');
    setValidationError(null);
    setIsDropdownOpen(false);
    onSelectCity(city);
  };

  const handleRecentClick = async (cityName: string) => {
    setQuery(cityName);
    setIsSearching(true);
    try {
      const results = await searchCities(cityName);
      if (results.length > 0) {
        handleSelectResult(results[0]);
      }
    } catch (err: any) {
      setValidationError(err.message || 'Could not load city.');
    } finally {
      setIsSearching(false);
    }
  };

  const clearRecent = (e: React.MouseEvent) => {
    e.stopPropagation();
    setRecentSearches([]);
    try {
      localStorage.removeItem('weather_recent_searches');
    } catch {}
  };

  return (
    <div ref={containerRef} className="w-full max-w-2xl mx-auto relative z-30">
      {/* Search Input Container */}
      <form onSubmit={handleSubmit} className="relative">
        <div className={`relative flex items-center bg-slate-900/90 border rounded-xl backdrop-blur-md shadow-lg transition-all duration-200 ${
          validationError
            ? 'border-rose-500/80 ring-2 ring-rose-500/20'
            : isDropdownOpen
            ? 'border-sky-500/80 ring-2 ring-sky-500/20 shadow-sky-500/5'
            : 'border-slate-800 hover:border-slate-700'
        }`}>
          <div className="pl-4 pr-2 text-slate-400 flex items-center pointer-events-none">
            {isSearching || isLoadingWeather ? (
              <Loader2 className="w-5 h-5 animate-spin text-sky-400" />
            ) : (
              <Search className="w-5 h-5 text-slate-400" />
            )}
          </div>

          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => {
              if (query.trim().length >= 2 && suggestions.length > 0) {
                setIsDropdownOpen(true);
              }
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search city, state, or capital (e.g., Tokyo, London, Seattle)..."
            aria-label="Search city or location"
            className="w-full py-3.5 bg-transparent text-slate-100 placeholder-slate-500 text-sm md:text-base focus:outline-none"
          />

          {/* Clear input button */}
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setValidationError(null);
                setSuggestions([]);
                setIsDropdownOpen(false);
                inputRef.current?.focus();
              }}
              className="p-1.5 text-slate-400 hover:text-slate-200 rounded-md transition-colors mr-1"
              aria-label="Clear search input"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          {/* Current Location button */}
          <button
            type="button"
            onClick={onRequestCurrentLocation}
            disabled={isLocating || isLoadingWeather}
            title="Use current GPS location"
            className="flex items-center gap-1.5 mr-2 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/60 transition-all disabled:opacity-50"
          >
            {isLocating ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-sky-400" />
            ) : (
              <Compass className="w-3.5 h-3.5 text-sky-400" />
            )}
            <span className="hidden sm:inline">My Location</span>
          </button>
        </div>
      </form>

      {/* Validation / Error banner */}
      {validationError && (
        <div className="flex items-center gap-2 mt-2 px-3 py-2 rounded-lg bg-rose-950/40 border border-rose-800/50 text-rose-300 text-xs animate-in fade-in duration-150">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Autocomplete Dropdown */}
      {isDropdownOpen && suggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-slate-900/95 border border-slate-800 rounded-xl shadow-2xl backdrop-blur-xl overflow-hidden z-40 max-h-72 overflow-y-auto">
          <div className="px-3 py-2 text-[11px] font-medium uppercase tracking-wider text-slate-500 border-b border-slate-800/80 flex items-center justify-between">
            <span>Matching Locations ({suggestions.length})</span>
            <span className="text-[10px] text-slate-600">Use ↑↓ keys + Enter</span>
          </div>

          <ul className="py-1">
            {suggestions.map((item, index) => {
              const isSelected = index === highlightedIndex;
              const locationSubtext = [item.admin1, item.country].filter(Boolean).join(', ');

              return (
                <li key={`${item.id}-${index}`}>
                  <button
                    type="button"
                    onClick={() => handleSelectResult(item)}
                    onMouseEnter={() => setHighlightedIndex(index)}
                    className={`w-full text-left px-4 py-2.5 flex items-center justify-between transition-colors ${
                      isSelected ? 'bg-sky-500/15 text-white' : 'text-slate-200 hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <MapPin className={`w-4 h-4 shrink-0 ${isSelected ? 'text-sky-400' : 'text-slate-500'}`} />
                      <div className="truncate">
                        <span className="font-medium text-sm text-slate-100">{item.name}</span>
                        {locationSubtext && (
                          <span className="text-xs text-slate-400 ml-2">· {locationSubtext}</span>
                        )}
                      </div>
                    </div>
                    {item.country_code && (
                      <span className="text-[11px] font-mono font-medium px-1.5 py-0.5 rounded bg-slate-800/80 text-slate-400 shrink-0 ml-2">
                        {item.country_code}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Quick Select & Recent Searches Bar */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
        <span className="text-slate-500 font-medium mr-1 text-[11px] uppercase tracking-wider">Quick:</span>
        {POPULAR_CITIES.map((city) => (
          <button
            key={city.name}
            type="button"
            onClick={() => handlePopularCityClick(city)}
            className="px-2.5 py-1 rounded-md bg-slate-900/60 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800/80 transition-colors"
          >
            {city.name}
          </button>
        ))}

        {recentSearches.length > 0 && (
          <div className="ml-auto hidden md:flex items-center gap-1 text-[11px] text-slate-500">
            <History className="w-3 h-3 text-slate-500" />
            <span>Recent:</span>
            {recentSearches.slice(0, 3).map((cityName) => (
              <button
                key={cityName}
                type="button"
                onClick={() => handleRecentClick(cityName)}
                className="hover:text-slate-300 underline decoration-slate-700 underline-offset-2 ml-1"
              >
                {cityName}
              </button>
            ))}
            <button
              type="button"
              onClick={clearRecent}
              className="text-slate-600 hover:text-slate-400 ml-1.5 text-[10px]"
              title="Clear recent searches"
            >
              (clear)
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
