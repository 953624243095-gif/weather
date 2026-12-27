export interface WeatherConditionInfo {
  code: number;
  label: string;
  description: string;
  iconName: 'Sun' | 'Moon' | 'CloudSun' | 'CloudMoon' | 'Cloud' | 'CloudRain' | 'CloudDrizzle' | 'CloudLightning' | 'CloudSnow' | 'CloudFog';
  category: 'clear' | 'partly_cloudy' | 'cloudy' | 'fog' | 'drizzle' | 'rain' | 'snow' | 'thunder';
  theme: {
    bgFrom: string;
    bgTo: string;
    accent: string;
    glowColor: string;
    bannerGradient: string;
  };
}

export function getWeatherCondition(code: number, isDay: boolean = true): WeatherConditionInfo {
  // WMO Code interpretation
  switch (code) {
    case 0:
      return {
        code,
        label: isDay ? 'Clear Sky' : 'Clear Night',
        description: isDay ? 'Bright and sunny skies with excellent visibility' : 'Clear skies with visible stars',
        iconName: isDay ? 'Sun' : 'Moon',
        category: 'clear',
        theme: isDay
          ? {
              bgFrom: 'from-amber-500/20',
              bgTo: 'to-sky-500/10',
              accent: 'text-amber-400',
              glowColor: 'rgba(245, 158, 11, 0.25)',
              bannerGradient: 'from-amber-500/15 via-sky-500/10 to-transparent'
            }
          : {
              bgFrom: 'from-indigo-950/40',
              bgTo: 'to-slate-900/40',
              accent: 'text-indigo-300',
              glowColor: 'rgba(99, 102, 241, 0.2)',
              bannerGradient: 'from-indigo-950/30 via-slate-900/20 to-transparent'
            }
      };

    case 1:
      return {
        code,
        label: isDay ? 'Mainly Sunny' : 'Mainly Clear',
        description: 'Mostly cloudless sky with pleasant atmospheric conditions',
        iconName: isDay ? 'Sun' : 'Moon',
        category: 'clear',
        theme: isDay
          ? {
              bgFrom: 'from-amber-500/15',
              bgTo: 'to-sky-600/15',
              accent: 'text-amber-300',
              glowColor: 'rgba(251, 191, 36, 0.2)',
              bannerGradient: 'from-amber-500/10 via-sky-500/10 to-transparent'
            }
          : {
              bgFrom: 'from-indigo-900/30',
              bgTo: 'to-slate-900/40',
              accent: 'text-indigo-300',
              glowColor: 'rgba(99, 102, 241, 0.15)',
              bannerGradient: 'from-indigo-900/25 via-slate-900/20 to-transparent'
            }
      };

    case 2:
      return {
        code,
        label: 'Partly Cloudy',
        description: 'Scattered clouds with periods of sunshine',
        iconName: isDay ? 'CloudSun' : 'CloudMoon',
        category: 'partly_cloudy',
        theme: {
          bgFrom: 'from-sky-500/15',
          bgTo: 'to-slate-800/20',
          accent: 'text-sky-300',
          glowColor: 'rgba(56, 189, 248, 0.2)',
          bannerGradient: 'from-sky-500/15 via-slate-800/15 to-transparent'
        }
      };

    case 3:
      return {
        code,
        label: 'Overcast',
        description: 'Dull sky fully blanketed with thick continuous cloud cover',
        iconName: 'Cloud',
        category: 'cloudy',
        theme: {
          bgFrom: 'from-slate-700/20',
          bgTo: 'to-slate-900/30',
          accent: 'text-slate-300',
          glowColor: 'rgba(148, 163, 184, 0.15)',
          bannerGradient: 'from-slate-700/15 via-slate-900/25 to-transparent'
        }
      };

    case 45:
    case 48:
      return {
        code,
        label: code === 45 ? 'Foggy' : 'Depositing Rime Fog',
        description: 'Dense reduced visibility with ambient moisture suspension',
        iconName: 'CloudFog',
        category: 'fog',
        theme: {
          bgFrom: 'from-teal-800/15',
          bgTo: 'to-slate-900/30',
          accent: 'text-teal-300',
          glowColor: 'rgba(45, 212, 191, 0.15)',
          bannerGradient: 'from-teal-800/15 via-slate-900/20 to-transparent'
        }
      };

    case 51:
    case 53:
    case 55:
      return {
        code,
        label: code === 51 ? 'Light Drizzle' : code === 53 ? 'Moderate Drizzle' : 'Dense Drizzle',
        description: 'Fine misting water droplets falling continuously',
        iconName: 'CloudDrizzle',
        category: 'drizzle',
        theme: {
          bgFrom: 'from-blue-600/15',
          bgTo: 'to-slate-900/30',
          accent: 'text-blue-300',
          glowColor: 'rgba(96, 165, 250, 0.2)',
          bannerGradient: 'from-blue-600/15 via-slate-900/20 to-transparent'
        }
      };

    case 56:
    case 57:
      return {
        code,
        label: 'Freezing Drizzle',
        description: 'Freezing precipitation forming icy surface glaze',
        iconName: 'CloudSnow',
        category: 'snow',
        theme: {
          bgFrom: 'from-cyan-600/20',
          bgTo: 'to-slate-900/30',
          accent: 'text-cyan-300',
          glowColor: 'rgba(34, 211, 238, 0.2)',
          bannerGradient: 'from-cyan-600/15 via-slate-900/20 to-transparent'
        }
      };

    case 61:
    case 63:
    case 65:
      return {
        code,
        label: code === 61 ? 'Slight Rain' : code === 63 ? 'Moderate Rain' : 'Heavy Rain',
        description: 'Sustained rainfall with wet ground conditions',
        iconName: 'CloudRain',
        category: 'rain',
        theme: {
          bgFrom: 'from-blue-700/25',
          bgTo: 'to-slate-950/40',
          accent: 'text-blue-400',
          glowColor: 'rgba(59, 130, 246, 0.25)',
          bannerGradient: 'from-blue-700/20 via-slate-900/30 to-transparent'
        }
      };

    case 66:
    case 67:
      return {
        code,
        label: 'Freezing Rain',
        description: 'Hazardous sub-freezing liquid precipitation',
        iconName: 'CloudSnow',
        category: 'snow',
        theme: {
          bgFrom: 'from-cyan-700/20',
          bgTo: 'to-slate-900/30',
          accent: 'text-cyan-300',
          glowColor: 'rgba(6, 182, 212, 0.2)',
          bannerGradient: 'from-cyan-700/20 via-slate-900/25 to-transparent'
        }
      };

    case 71:
    case 73:
    case 75:
      return {
        code,
        label: code === 71 ? 'Slight Snow' : code === 73 ? 'Moderate Snow' : 'Heavy Snowfall',
        description: 'Accumulating crystalline snowfall across the terrain',
        iconName: 'CloudSnow',
        category: 'snow',
        theme: {
          bgFrom: 'from-slate-500/20',
          bgTo: 'to-cyan-900/20',
          accent: 'text-cyan-200',
          glowColor: 'rgba(165, 243, 252, 0.2)',
          bannerGradient: 'from-slate-500/15 via-cyan-900/20 to-transparent'
        }
      };

    case 77:
      return {
        code,
        label: 'Snow Grains',
        description: 'Crisp tiny frozen granular particles falling',
        iconName: 'CloudSnow',
        category: 'snow',
        theme: {
          bgFrom: 'from-slate-600/20',
          bgTo: 'to-cyan-900/20',
          accent: 'text-cyan-200',
          glowColor: 'rgba(165, 243, 252, 0.2)',
          bannerGradient: 'from-slate-600/15 via-cyan-900/20 to-transparent'
        }
      };

    case 80:
    case 81:
    case 82:
      return {
        code,
        label: code === 80 ? 'Light Rain Showers' : code === 81 ? 'Passing Showers' : 'Violent Rain Showers',
        description: 'Intermittent bursts of downpour with shifting skies',
        iconName: 'CloudRain',
        category: 'rain',
        theme: {
          bgFrom: 'from-blue-600/25',
          bgTo: 'to-slate-900/40',
          accent: 'text-blue-400',
          glowColor: 'rgba(96, 165, 250, 0.25)',
          bannerGradient: 'from-blue-600/20 via-slate-900/30 to-transparent'
        }
      };

    case 85:
    case 86:
      return {
        code,
        label: 'Snow Showers',
        description: 'Gusty bursts of falling snowflakes and flurries',
        iconName: 'CloudSnow',
        category: 'snow',
        theme: {
          bgFrom: 'from-slate-500/20',
          bgTo: 'to-cyan-950/30',
          accent: 'text-cyan-200',
          glowColor: 'rgba(165, 243, 252, 0.2)',
          bannerGradient: 'from-slate-500/15 via-cyan-950/25 to-transparent'
        }
      };

    case 95:
      return {
        code,
        label: 'Thunderstorm',
        description: 'Atmospheric electrical discharges accompanied by thunder & rain',
        iconName: 'CloudLightning',
        category: 'thunder',
        theme: {
          bgFrom: 'from-purple-900/30',
          bgTo: 'to-amber-900/20',
          accent: 'text-amber-400',
          glowColor: 'rgba(217, 119, 6, 0.3)',
          bannerGradient: 'from-purple-900/25 via-amber-900/15 to-transparent'
        }
      };

    case 96:
    case 99:
      return {
        code,
        label: 'Thunderstorm with Hail',
        description: 'Severe storm with dangerous lightning and damaging hail pellets',
        iconName: 'CloudLightning',
        category: 'thunder',
        theme: {
          bgFrom: 'from-purple-950/40',
          bgTo: 'to-red-950/25',
          accent: 'text-amber-400',
          glowColor: 'rgba(239, 68, 68, 0.25)',
          bannerGradient: 'from-purple-950/30 via-red-950/20 to-transparent'
        }
      };

    default:
      return {
        code,
        label: 'Partly Cloudy',
        description: 'Mild atmospheric conditions with moderate cloud formations',
        iconName: isDay ? 'CloudSun' : 'CloudMoon',
        category: 'partly_cloudy',
        theme: {
          bgFrom: 'from-slate-700/20',
          bgTo: 'to-slate-900/30',
          accent: 'text-slate-300',
          glowColor: 'rgba(148, 163, 184, 0.15)',
          bannerGradient: 'from-slate-700/15 via-slate-900/25 to-transparent'
        }
      };
  }
}

export function getWindDirection(degrees: number): string {
  const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const index = Math.round((degrees % 360) / 22.5) % 16;
  return directions[index];
}

export function getUvLevel(uv: number): { label: string; color: string; advice: string } {
  if (uv < 3) {
    return { label: 'Low', color: 'text-emerald-400', advice: 'No protection needed. Safe for outdoor activities.' };
  } else if (uv < 6) {
    return { label: 'Moderate', color: 'text-amber-400', advice: 'Wear sunscreen, hat, and sunglasses during midday.' };
  } else if (uv < 8) {
    return { label: 'High', color: 'text-orange-400', advice: 'Seek shade during peak daylight hours. Slip, slop, slap!' };
  } else if (uv < 11) {
    return { label: 'Very High', color: 'text-rose-400', advice: 'Avoid sun exposure around midday. Protective gear mandatory.' };
  } else {
    return { label: 'Extreme', color: 'text-purple-400', advice: 'Take full precautions. Unprotected skin can burn quickly.' };
  }
}

export function getHumidityDescription(humidity: number): string {
  if (humidity < 30) return 'Dry air, hydrate well';
  if (humidity <= 60) return 'Comfortable & pleasant range';
  if (humidity <= 75) return 'Humid atmosphere';
  return 'Very muggy & high moisture';
}

export function celsiusToFahrenheit(c: number): number {
  return Math.round((c * 9) / 5 + 32);
}

export function fahrenheitToCelsius(f: number): number {
  return Math.round(((f - 32) * 5) / 9);
}

export function kmhToMph(kmh: number): number {
  return Math.round(kmh * 0.621371);
}
