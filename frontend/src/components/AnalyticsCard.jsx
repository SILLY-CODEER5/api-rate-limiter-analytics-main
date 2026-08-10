import React from 'react';

export const AnalyticsCard = ({ title, value, icon: Icon, colorClass, borderClass, subText }) => {
  return (
    <div className={`glass-card glass-card-hover p-5 rounded-xl flex items-center justify-between gap-4 border-l-4 ${borderClass}`}>
      <div className="flex-1">
        <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1">{title}</p>
        <h3 className={`text-3xl font-bold font-mono tracking-tight text-white text-glow`}>
          {typeof value === 'number' ? value.toLocaleString() : value}
        </h3>
        {subText && (
          <p className="text-xs text-gray-400 mt-2 font-mono">{subText}</p>
        )}
      </div>
      <div className={`p-3 rounded-lg bg-[#1f2833] ${colorClass} bg-opacity-40 border border-gray-800`}>
        <Icon className="h-6 w-6" />
      </div>
    </div>
  );
};

export default AnalyticsCard;
