import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { DailyWeather } from '../types';
import { getWeatherCondition } from '../utils/weatherCodes';
import { formatTemperature } from '../utils/temperature';

interface ForecastViewProps {
  daily: DailyWeather;
  unit: 'C' | 'F';
}

export function ForecastView({ daily, unit }: ForecastViewProps) {
  // Format data for Recharts and Cards
  const forecastData = daily.time.map((dateStr, index) => {
    const date = new Date(dateStr);
    const dayName = new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(date);
    
    // Create base data
    const maxC = daily.temperature_2m_max[index];
    const minC = daily.temperature_2m_min[index];
    
    // For chart, we need raw numbers based on the selected unit
    const maxVal = unit === 'C' ? maxC : (maxC * 9/5) + 32;
    const minVal = unit === 'C' ? minC : (minC * 9/5) + 32;

    return {
      day: dayName,
      date: dateStr,
      maxVal: Math.round(maxVal),
      minVal: Math.round(minVal),
      maxC,
      minC,
      code: daily.weather_code[index],
      precipProb: daily.precipitation_probability_max[index]
    };
  });

  return (
    <div className="space-y-6">
      {/* Chart */}
      <div className="bg-white/5 backdrop-blur-xl rounded-[2rem] p-6 shadow-2xl border border-white/10">
        <h3 className="text-xl font-bold text-white mb-6 px-2 drop-shadow-sm flex items-center gap-2">
          7-Day Temperature Trend
        </h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={forecastData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorMax" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#818cf8" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#818cf8" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff1a" />
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <Tooltip 
                contentStyle={{ borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(15, 23, 42, 0.8)', backdropFilter: 'blur(12px)', color: '#fff', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.3)' }}
                itemStyle={{ color: '#e2e8f0' }}
                formatter={(value: number) => [`${value}°${unit}`, 'Temperature']}
              />
              <Area type="monotone" dataKey="maxVal" name="Max Temp" stroke="#818cf8" strokeWidth={3} fillOpacity={1} fill="url(#colorMax)" />
              <Area type="monotone" dataKey="minVal" name="Min Temp" stroke="#64748b" strokeWidth={2} strokeDasharray="4 4" fillOpacity={0} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Daily Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        {forecastData.slice(1, 8).map((day, idx) => {
          const condition = getWeatherCondition(day.code);
          const Icon = condition.Icon;
          
          return (
            <div key={idx} className="bg-white/5 backdrop-blur-xl rounded-2xl p-5 shadow-lg border border-white/10 flex flex-col items-center text-center hover:bg-white/10 transition-colors">
              <p className="text-slate-300 font-medium mb-3">{day.day}</p>
              <Icon className="w-10 h-10 text-white mb-3 drop-shadow-md" strokeWidth={1.5} />
              <div className="flex gap-3 text-sm">
                <span className="font-bold text-white">{formatTemperature(day.maxC, unit)}</span>
                <span className="text-slate-400 font-medium">{formatTemperature(day.minC, unit)}</span>
              </div>
              {day.precipProb > 20 && (
                <div className="mt-3 text-xs font-semibold text-indigo-300 bg-indigo-500/20 border border-indigo-500/30 px-3 py-1 rounded-full">
                  {day.precipProb}% rain
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
