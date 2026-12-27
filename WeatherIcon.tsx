import React from 'react';
import {
  Sun,
  Moon,
  CloudSun,
  CloudMoon,
  Cloud,
  CloudRain,
  CloudDrizzle,
  CloudLightning,
  CloudSnow,
  CloudFog
} from 'lucide-react';
import { getWeatherCondition } from '../utils/weatherCodes';

interface WeatherIconProps {
  code: number;
  isDay?: boolean;
  className?: string;
  size?: number;
}

export const WeatherIcon: React.FC<WeatherIconProps> = ({
  code,
  isDay = true,
  className = 'w-6 h-6',
  size
}) => {
  const condition = getWeatherCondition(code, isDay);

  const iconProps = {
    className,
    size: size || 24,
    'aria-hidden': true
  };

  switch (condition.iconName) {
    case 'Sun':
      return <Sun {...iconProps} className={`${className} text-amber-400`} />;
    case 'Moon':
      return <Moon {...iconProps} className={`${className} text-indigo-300`} />;
    case 'CloudSun':
      return <CloudSun {...iconProps} className={`${className} text-amber-300`} />;
    case 'CloudMoon':
      return <CloudMoon {...iconProps} className={`${className} text-indigo-300`} />;
    case 'Cloud':
      return <Cloud {...iconProps} className={`${className} text-slate-300`} />;
    case 'CloudDrizzle':
      return <CloudDrizzle {...iconProps} className={`${className} text-sky-400`} />;
    case 'CloudRain':
      return <CloudRain {...iconProps} className={`${className} text-blue-400`} />;
    case 'CloudLightning':
      return <CloudLightning {...iconProps} className={`${className} text-amber-400`} />;
    case 'CloudSnow':
      return <CloudSnow {...iconProps} className={`${className} text-cyan-200`} />;
    case 'CloudFog':
      return <CloudFog {...iconProps} className={`${className} text-teal-300`} />;
    default:
      return <CloudSun {...iconProps} className={`${className} text-amber-300`} />;
  }
};
