import { useState, useEffect } from 'react';
import { Droplets, Wind, ThermometerSun, SunDim, Leaf } from 'lucide-react';
import type { CurrentWeather, GeocodingResult, WeatherData } from '../types';
import { getWeatherCondition } from '../utils/weatherCodes';
import { formatTemperature } from '../utils/temperature';

interface CurrentWeatherViewProps {
  weather: WeatherData;
  location: GeocodingResult;
  unit: 'C' | 'F';
}

export function CurrentWeatherView({ weather, location, unit }: CurrentWeatherViewProps) {
  const current = weather.current;
  const condition = getWeatherCondition(current.weather_code, current.is_day === 1);
  const Icon = condition.Icon;
  
  const [localTime, setLocalTime] = useState<string>('');

  useEffect(() => {
    if (!location.timezone) {
      setLocalTime('');
      return;
    }
    
    const updateTime = () => {
      try {
        const timeString = new Intl.DateTimeFormat('en-US', {
          timeZone: location.timezone,
          hour: 'numeric',
          minute: 'numeric',
          hour12: true
        }).format(new Date());
        setLocalTime(timeString);
      } catch (e) {
        setLocalTime('');
      }
    };
    
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [location.timezone]);

  return (
    <div className="bg-white/10 backdrop-blur-2xl border border-white/20 text-white rounded-[2rem] p-8 shadow-2xl relative overflow-hidden">
      <div className="relative z-10 flex flex-col md:flex-row justify-between items-center md:items-start gap-8">
        <div className="text-center md:text-left">
          <h2 className="text-4xl font-bold mb-1 tracking-tight drop-shadow-md">
            {location.name}
          </h2>
          <p className="text-slate-300 font-medium mb-8 flex items-center justify-center md:justify-start gap-2">
            <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse"></span>
            {location.admin1 ? `${location.admin1}, ` : ''}{location.country}
            {localTime && (
              <>
                <span className="opacity-50">•</span>
                <span>{localTime}</span>
              </>
            )}
          </p>
          <div className="flex items-center justify-center md:justify-start gap-5">
            <div className="p-4 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-md shadow-inner">
              <Icon className="w-16 h-16 text-yellow-300 drop-shadow-lg" strokeWidth={1.5} />
            </div>
            <div>
              <div className="text-7xl font-black tracking-tighter drop-shadow-lg bg-clip-text text-transparent bg-gradient-to-b from-white to-white/70">
                {formatTemperature(current.temperature_2m, unit)}
              </div>
              <p className="text-xl font-medium mt-2 text-indigo-200">{condition.description}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 w-full mt-6 md:mt-8">
          <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 flex items-center gap-4 hover:bg-white/10 transition-colors">
            <div className="bg-white/10 p-2 rounded-xl">
              <ThermometerSun className="w-6 h-6 text-indigo-300" />
            </div>
            <div>
              <p className="text-slate-400 text-xs sm:text-sm font-medium">Feels Like</p>
              <p className="font-semibold text-base sm:text-lg">{formatTemperature(current.apparent_temperature, unit)}</p>
            </div>
          </div>
          <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 flex items-center gap-4 hover:bg-white/10 transition-colors">
            <div className="bg-white/10 p-2 rounded-xl">
              <Droplets className="w-6 h-6 text-indigo-300" />
            </div>
            <div>
              <p className="text-slate-400 text-xs sm:text-sm font-medium">Humidity</p>
              <p className="font-semibold text-base sm:text-lg">{current.relative_humidity_2m}%</p>
            </div>
          </div>
          <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 flex items-center gap-4 hover:bg-white/10 transition-colors">
            <div className="bg-white/10 p-2 rounded-xl">
              <Wind className="w-6 h-6 text-indigo-300" />
            </div>
            <div>
              <p className="text-slate-400 text-xs sm:text-sm font-medium">Wind</p>
              <p className="font-semibold text-base sm:text-lg">{Math.round(current.wind_speed_10m)} km/h</p>
            </div>
          </div>
          <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 flex items-center gap-4 hover:bg-white/10 transition-colors">
            <div className="bg-white/10 p-2 rounded-xl">
              <SunDim className="w-6 h-6 text-indigo-300" />
            </div>
            <div>
              <p className="text-slate-400 text-xs sm:text-sm font-medium">UV Index</p>
              <p className="font-semibold text-base sm:text-lg">{weather.uvIndex ?? '--'}</p>
            </div>
          </div>
          <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 flex items-center gap-4 hover:bg-white/10 transition-colors col-span-2">
            <div className="bg-white/10 p-2 rounded-xl">
              <Leaf className="w-6 h-6 text-indigo-300" />
            </div>
            <div>
              <p className="text-slate-400 text-xs sm:text-sm font-medium">Air Quality (AQI)</p>
              <p className="font-semibold text-base sm:text-lg">{weather.aqi !== undefined ? weather.aqi : '--'}</p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Decorative background shapes */}
      <div className="absolute -top-32 -right-32 w-96 h-96 bg-indigo-500/20 rounded-full blur-[80px] pointer-events-none"></div>
      <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-blue-500/20 rounded-full blur-[80px] pointer-events-none"></div>
    </div>
  );
}
