import React from 'react';
import type { DashboardMetrics } from '../types';

interface DashboardCardsProps {
  metrics: DashboardMetrics;
  loading: boolean;
}

const DashboardCards: React.FC<DashboardCardsProps> = ({ metrics, loading }) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-slate-800 rounded-xl p-4 animate-pulse border border-gray-700/50">
            <div className="h-3 bg-slate-700 rounded w-2/3 mb-2"></div>
            <div className="h-6 bg-slate-700 rounded w-1/4"></div>
          </div>
        ))}
      </div>
    );
  }

  const cards = [
    { label: 'Total Cases', value: metrics.totalCases, icon: '📁', color: 'text-blue-500' },
    { label: 'Hearings (7d)', value: metrics.hearingsNext7Days, icon: '📅', color: 'text-emerald-500' },
    { label: 'Pending Tasks', value: metrics.pendingTasks, icon: '🕒', color: 'text-amber-500' },
    { label: 'Completed Tasks', value: metrics.completedTasks, icon: '✅', color: 'text-purple-500' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {cards.map((card, idx) => (
        <div 
          key={idx} 
          className="bg-gradient-to-b from-slate-800 to-slate-900 rounded-xl px-5 py-6 shadow-md border border-gray-700/50 flex flex-col gap-3 group hover:border-gray-500 hover:shadow-xl transition-all duration-300 cursor-default active:scale-[0.98]"
        >
          <div className="flex items-center justify-between">
            <p className="text-[10px] text-gray-500 font-black uppercase tracking-[0.2em]">
              {card.label}
            </p>
            <span className="text-lg opacity-70 group-hover:opacity-100 transition-opacity">
              {card.icon}
            </span>
          </div>
          <p className={`text-3xl font-black ${card.color} tracking-tight`}>
            {card.value}
          </p>
        </div>
      ))}
    </div>
  );
};

export default DashboardCards;
