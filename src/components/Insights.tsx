import React, { useState, useEffect } from 'react';
import { Lightbulb, Loader2 } from 'lucide-react';
import { Expense } from '../types';
import { generateInsights } from '../lib/gemini';

interface InsightsProps {
  expenses: Expense[];
}

export default function Insights({ expenses }: InsightsProps) {
  const [insights, setInsights] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (expenses.length > 0) {
      fetchInsights();
    }
  }, [expenses]);

  const fetchInsights = async () => {
    setIsLoading(true);
    try {
      const result = await generateInsights(expenses);
      setInsights(result);
    } catch (error) {
      console.error("Failed to generate insights", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="card-neon p-5 sm:p-6 rounded-xl">
      <div className="flex items-center space-x-3 mb-4 sm:mb-6 border-b border-[#00E5FF]/20 pb-4">
        <div className="p-2 bg-[#00E5FF]/10 border border-[#00E5FF]/30 rounded-lg shadow-[0_0_10px_rgba(0,229,255,0.2)]">
          <Lightbulb className="w-5 h-5 sm:w-6 sm:h-6 text-[#00E5FF]" />
        </div>
        <h2 className="text-lg sm:text-xl font-bold text-[#00E5FF] highlight-neon tracking-widest uppercase">Smart Insights</h2>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-12 space-y-4">
          <Loader2 className="w-8 h-8 text-[#00E5FF] animate-spin drop-shadow-[0_0_8px_rgba(0,229,255,0.8)]" />
          <p className="text-[#E0E0E0] font-mono tracking-widest text-sm animate-pulse">Analyzing your spending patterns...</p>
        </div>
      ) : insights.length > 0 ? (
        <div className="space-y-4">
          {insights.map((insight, index) => (
            <div key={index} className="matrix-input p-4 rounded-lg border border-transparent hover:border-[#00E5FF]/30 flex items-start space-x-3 transition-all">
              <div className="w-2 h-2 mt-2 rounded-full bg-[#00E5FF] shadow-[0_0_8px_rgba(0,229,255,0.8)] flex-shrink-0" />
              <p className="text-[#FFFFFF] font-mono text-sm leading-relaxed">{insight}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-[#E0E0E0]/50 font-mono tracking-widest text-sm">
          Add some expenses to get personalized financial insights.
        </div>
      )}
    </div>
  );
}
