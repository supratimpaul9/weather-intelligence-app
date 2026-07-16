import {
  Sun,
  Cloud,
  CloudRain,
  CloudLightning,
  CloudSnow,
  CloudFog,
  CloudDrizzle,
  Moon,
  type LucideIcon
} from 'lucide-react';

export interface WeatherCondition {
  description: string;
  Icon: LucideIcon;
}

export function getWeatherCondition(code: number, isDay: boolean = true): WeatherCondition {
  // WMO Weather interpretation codes (WW)
  // https://open-meteo.com/en/docs
  
  if (code === 0) {
    return { description: 'Clear sky', Icon: isDay ? Sun : Moon };
  }
  if (code === 1 || code === 2 || code === 3) {
    return { description: 'Partly cloudy', Icon: Cloud };
  }
  if (code === 45 || code === 48) {
    return { description: 'Fog', Icon: CloudFog };
  }
  if (code === 51 || code === 53 || code === 55) {
    return { description: 'Drizzle', Icon: CloudDrizzle };
  }
  if (code === 56 || code === 57) {
    return { description: 'Freezing Drizzle', Icon: CloudDrizzle };
  }
  if (code === 61 || code === 63 || code === 65) {
    return { description: 'Rain', Icon: CloudRain };
  }
  if (code === 66 || code === 67) {
    return { description: 'Freezing Rain', Icon: CloudRain };
  }
  if (code === 71 || code === 73 || code === 75) {
    return { description: 'Snow fall', Icon: CloudSnow };
  }
  if (code === 77) {
    return { description: 'Snow grains', Icon: CloudSnow };
  }
  if (code === 80 || code === 81 || code === 82) {
    return { description: 'Rain showers', Icon: CloudRain };
  }
  if (code === 85 || code === 86) {
    return { description: 'Snow showers', Icon: CloudSnow };
  }
  if (code === 95 || code === 96 || code === 99) {
    return { description: 'Thunderstorm', Icon: CloudLightning };
  }
  
  return { description: 'Unknown', Icon: Cloud };
}
