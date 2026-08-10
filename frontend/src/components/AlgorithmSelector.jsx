import React from 'react';
import { Sliders, RefreshCw, HelpCircle, Activity } from 'lucide-react';

const ALGO_DETAILS = {
  'fixed-window': {
    title: 'Fixed Window Counter',
    description: 'Divides time into fixed 60-second intervals. Simple and fast, but susceptible to double-limit bursts (traffic spikes right at the boundary of two windows).',
    complexity: 'O(1) Memory, O(1) Time'
  },
  'sliding-log': {
    title: 'Sliding Window Log',
    description: 'Logs every single request timestamp in memory and cleans entries older than 60 seconds. Extremely accurate, but memory-intensive for high traffic volume.',
    complexity: 'O(N) Memory, O(1) Time'
  },
  'token-bucket': {
    title: 'Token Bucket',
    description: 'Tokens refill at a steady rate over time. Incoming requests consume tokens. Refills are calculated mathematically on-the-fly, allowing bursts up to bucket capacity.',
    complexity: 'O(1) Memory, O(1) Time'
  }
};

export const AlgorithmSelector = ({ currentAlgorithm, onAlgorithmChange, userPlan, onPlanChange, onReset }) => {
  const currentInfo = ALGO_DETAILS[currentAlgorithm] || ALGO_DETAILS['fixed-window'];

  return (
    <div className="glass-card p-6 rounded-xl flex flex-col gap-6 border border-gray-800">
      {/* Header section */}
      <div className="flex items-center gap-2 border-b border-gray-800 pb-4">
        <Sliders className="h-5 w-5 text-[#66fcf1]" />
        <h2 className="text-lg font-bold text-white uppercase tracking-wider">Policy Controller</h2>
      </div>

      {/* Select Active Algorithm */}
      <div>
        <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
          Rate Limiter Algorithm
        </label>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {Object.keys(ALGO_DETAILS).map((algoKey) => (
            <button
              key={algoKey}
              onClick={() => onAlgorithmChange(algoKey)}
              className={`py-2.5 px-4 rounded-lg font-semibold text-sm transition-all border text-left flex flex-col justify-between h-20 ${
                currentAlgorithm === algoKey
                  ? 'bg-[#66fcf1] bg-opacity-10 border-[#66fcf1] text-[#66fcf1]'
                  : 'bg-[#1f2833] bg-opacity-30 border-gray-800 text-gray-400 hover:border-gray-700 hover:text-white'
              }`}
            >
              <span className="block">{ALGO_DETAILS[algoKey].title}</span>
              <span className="text-[10px] text-gray-500 font-mono self-end">
                {algoKey === currentAlgorithm ? '● Active' : '○ Select'}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Active Algorithm Details Explainer */}
      <div className="bg-[#1f2833] bg-opacity-35 border border-gray-800 rounded-lg p-4">
        <div className="flex items-start gap-2.5">
          <HelpCircle className="h-4 w-4 text-[#66fcf1] mt-0.5 flex-shrink-0" />
          <div>
            <h4 className="text-sm font-bold text-white mb-1 flex items-center gap-2">
              How it works: <span className="text-xs font-semibold text-[#66fcf1] font-mono">{currentInfo.title}</span>
            </h4>
            <p className="text-xs text-gray-400 leading-relaxed mb-2">
              {currentInfo.description}
            </p>
            <div className="inline-flex items-center gap-1.5 text-[10px] font-mono bg-black bg-opacity-30 text-gray-500 px-2 py-0.5 rounded border border-gray-800">
              <Activity className="h-3 w-3" /> Complexity: {currentInfo.complexity}
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Plan Selector & Reset Stats */}
      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4 pt-2 border-t border-gray-850">
        <div>
          <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
            Database Plan Toggle
          </label>
          <div className="inline-flex rounded-lg bg-[#1f2833] bg-opacity-60 border border-gray-850 p-1">
            <button
              onClick={() => onPlanChange('free')}
              className={`py-1.5 px-4 rounded-md text-xs font-bold transition-all ${
                userPlan === 'free'
                  ? 'bg-gray-700 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Free (10 req/min)
            </button>
            <button
              onClick={() => onPlanChange('premium')}
              className={`py-1.5 px-4 rounded-md text-xs font-bold transition-all ${
                userPlan === 'premium'
                  ? 'bg-[#66fcf1] text-[#0b0c10]'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Premium (100 req/min)
            </button>
          </div>
        </div>

        <button
          onClick={onReset}
          className="flex items-center justify-center gap-2 text-xs font-semibold bg-gray-900 border border-gray-850 hover:border-red-900 hover:text-red-400 text-gray-400 py-2.5 px-4 rounded-lg transition-colors cursor-pointer self-end sm:self-auto"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Reset Logs & Limits
        </button>
      </div>
    </div>
  );
};

export default AlgorithmSelector;
