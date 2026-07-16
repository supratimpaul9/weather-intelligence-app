import { Sparkles } from 'lucide-react';

interface AIInsightsProps {
  recommendation: string;
  isLoading: boolean;
}

export function AIInsights({ recommendation, isLoading }: AIInsightsProps) {
  if (!recommendation && !isLoading) return null;

  return (
    <div className="bg-white/5 backdrop-blur-xl rounded-[2rem] p-7 border border-white/10 shadow-2xl relative overflow-hidden">
      <div className="flex items-center gap-4 mb-5 relative z-10">
        <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-xl shadow-lg shadow-indigo-500/20 border border-white/20">
          <Sparkles className="w-5 h-5" />
        </div>
        <h3 className="text-xl font-bold text-white drop-shadow-sm">Plan Your Day</h3>
      </div>
      
      <div className="relative z-10">
        {isLoading ? (
          <div className="animate-pulse flex flex-col gap-3 mt-2">
            <div className="h-4 bg-white/10 rounded-md w-full"></div>
            <div className="h-4 bg-white/10 rounded-md w-5/6"></div>
            <div className="h-4 bg-white/10 rounded-md w-4/6"></div>
          </div>
        ) : (
          <p className="text-slate-300 leading-relaxed font-medium text-sm md:text-base">
            {recommendation}
          </p>
        )}
      </div>
      
      <div className="absolute -right-12 -bottom-12 opacity-[0.03] pointer-events-none">
        <Sparkles className="w-64 h-64 text-white" />
      </div>
    </div>
  );
}
