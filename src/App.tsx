import { useState, useEffect } from 'react';
import { SearchBar } from './components/SearchBar';
import { CurrentWeatherView } from './components/CurrentWeatherView';
import { ForecastView } from './components/ForecastView';
import { AIInsights } from './components/AIInsights';
import type { WeatherData, GeocodingResult } from './types';
import { CloudRain } from 'lucide-react';

export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [location, setLocation] = useState<GeocodingResult | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [recommendation, setRecommendation] = useState<string>('');
  
  const [isLoadingWeather, setIsLoadingWeather] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [unit, setUnit] = useState<'C' | 'F'>('C');

  const generateRecommendation = (data: WeatherData) => {
    const current = data.current;
    const weatherCode = current.weather_code;
    
    // WMO Weather codes for rain/drizzle/storm
    // 51-57 Drizzle, 61-67 Rain, 80-82 Rain showers, 95-99 Thunderstorm
    const isRainy = (weatherCode >= 51 && weatherCode <= 67) || 
                    (weatherCode >= 80 && weatherCode <= 82) || 
                    (weatherCode >= 95 && weatherCode <= 99);
    
    if (isRainy) {
      return 'It looks rainy outside. Bring an umbrella and consider indoor activities!';
    } else if (current.temperature_2m >= 30) {
      return 'It is very hot today! Stay hydrated, wear sunscreen, and avoid direct sun during peak hours.';
    } else if (current.temperature_2m <= 15) {
      return 'Chilly weather ahead. Make sure to wear warm layers or a jacket.';
    } else {
      return 'Great weather today! Perfect for a walk or outdoor activities.';
    }
  };

  const fetchWeather = async (city: string) => {
    setIsLoadingWeather(true);
    setError(null);
    setRecommendation('');
    
    try {
      // 1. Geocoding
      const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`);
      const geoData = await geoRes.json();
      
      if (!geoData.results || geoData.results.length === 0) {
        throw new Error(`Could not find city: ${city}`);
      }
      
      const loc = geoData.results[0];
      setLocation(loc);

      // 2. Weather & AQI Forecast
      const [weatherRes, aqiRes] = await Promise.all([
        fetch(`https://api.open-meteo.com/v1/forecast?latitude=${loc.latitude}&longitude=${loc.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max&timezone=auto&forecast_days=8`),
        fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${loc.latitude}&longitude=${loc.longitude}&current=us_aqi`)
      ]);
      
      if (!weatherRes.ok) throw new Error("Failed to fetch weather data");
      
      const weatherData: WeatherData = await weatherRes.json();
      const aqiData = aqiRes.ok ? await aqiRes.json() : null;
      
      weatherData.aqi = aqiData?.current?.us_aqi;
      weatherData.uvIndex = weatherData.daily?.uv_index_max?.[0];
      
      setWeather(weatherData);

      // 3. Set Local Recommendation
      setRecommendation(generateRecommendation(weatherData));

    } catch (err: any) {
      setError(err.message || "An unexpected error occurred");
      setLocation(null);
      setWeather(null);
    } finally {
      setIsLoadingWeather(false);
    }
  };

  // Initial load
  useEffect(() => {
    fetchWeather('London');
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900 via-slate-950 to-black text-slate-100 font-sans selection:bg-indigo-500/30 selection:text-indigo-200 pb-12 relative overflow-hidden">
      {/* Ambient background glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600/20 rounded-full blur-[120px] pointer-events-none" />

      <header className="sticky top-0 z-50 bg-slate-950/50 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-2.5 rounded-xl text-white shadow-lg shadow-indigo-500/20 border border-white/20">
              <CloudRain className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-white drop-shadow-sm">Weather Intelligence</h1>
          </div>
          
          <div className="flex-1 max-w-md">
            <SearchBar onSearch={fetchWeather} isLoading={isLoadingWeather} />
          </div>

          <div className="flex items-center bg-slate-900/50 rounded-lg p-1 border border-white/10 backdrop-blur-md">
            <button
              onClick={() => setUnit('C')}
              className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-all duration-300 ${unit === 'C' ? 'bg-white/20 text-white shadow-sm backdrop-blur-md border border-white/10' : 'text-slate-400 hover:text-slate-200'}`}
            >
              °C
            </button>
            <button
              onClick={() => setUnit('F')}
              className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-all duration-300 ${unit === 'F' ? 'bg-white/20 text-white shadow-sm backdrop-blur-md border border-white/10' : 'text-slate-400 hover:text-slate-200'}`}
            >
              °F
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 pt-8 relative z-10">
        {error && (
          <div className="bg-red-500/10 text-red-200 p-4 rounded-2xl mb-8 border border-red-500/20 backdrop-blur-md font-medium">
            {error}
          </div>
        )}

        {isLoadingWeather && !weather && (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="font-medium">Fetching weather data...</p>
          </div>
        )}

        {weather && location && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1 flex flex-col gap-8">
              <CurrentWeatherView weather={weather} location={location} unit={unit} />
              {recommendation && (
                <AIInsights recommendation={recommendation} isLoading={false} />
              )}
            </div>
            <div className="lg:col-span-2">
              <ForecastView daily={weather.daily} unit={unit} />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
