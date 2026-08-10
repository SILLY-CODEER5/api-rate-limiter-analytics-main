import React from 'react';
import { Shield, LogOut, Zap, Award } from 'lucide-react';

export const Header = ({ user, onLogout, onPlanChange }) => {
  return (
    <header className="glass-card border-b border-opacity-10 py-4 px-6 md:px-8 mb-8 flex flex-col md:flex-row justify-between items-center gap-4 rounded-b-xl">
      {/* Brand logo & tagline */}
      <div className="flex items-center gap-3">
        <div className="bg-[#66fcf1] bg-opacity-20 p-2.5 rounded-lg border border-[#66fcf1] border-opacity-40">
          <Shield className="h-6 w-6 text-[#66fcf1] text-glow" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-wider text-white flex items-center gap-2">
            RateGuard <span className="text-xs bg-[#1f2833] text-[#66fcf1] border border-[#66fcf1] border-opacity-35 px-2 py-0.5 rounded font-mono">ANALYTICS</span>
          </h1>
          <p className="text-xs text-gray-400">Manual API Rate Limiter Sandbox Platform</p>
        </div>
      </div>

      {/* User Info & Actions */}
      {user && (
        <div className="flex items-center gap-4 flex-wrap justify-center">
          {/* User Profile Summary */}
          <div className="flex items-center gap-3 bg-[#1f2833] bg-opacity-40 border border-gray-800 rounded-lg p-2 px-3">
            <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-[#66fcf1] to-[#45f3ff] flex items-center justify-center text-[#0b0c10] font-bold">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-semibold text-white leading-none mb-1">{user.name}</p>
              <p className="text-xs text-gray-400 leading-none">{user.email}</p>
            </div>
          </div>

          {/* Plan Status & Control */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400">Current Plan:</span>
            {user.plan === 'premium' ? (
              <span className="flex items-center gap-1 text-xs font-semibold bg-yellow-500 bg-opacity-20 text-yellow-400 border border-yellow-500 border-opacity-50 px-2.5 py-1 rounded-full">
                <Award className="h-3 w-3" /> Premium
              </span>
            ) : (
              <span className="flex items-center gap-1 text-xs font-semibold bg-gray-500 bg-opacity-20 text-gray-400 border border-gray-500 border-opacity-50 px-2.5 py-1 rounded-full">
                <Zap className="h-3 w-3" /> Free Tier
              </span>
            )}
          </div>

          {/* Quick Plan Switcher */}
          <button
            onClick={() => onPlanChange(user.plan === 'free' ? 'premium' : 'free')}
            className="text-xs font-semibold py-1.5 px-3 rounded-lg border border-gray-700 hover:border-[#66fcf1] hover:text-[#66fcf1] text-gray-300 transition-colors"
          >
            Switch to {user.plan === 'free' ? 'Premium' : 'Free'}
          </button>

          {/* Logout Button */}
          <button
            onClick={onLogout}
            className="flex items-center gap-1.5 text-xs font-semibold bg-red-950 bg-opacity-40 hover:bg-red-900 border border-red-900 text-red-400 py-1.5 px-3 rounded-lg transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" /> Logout
          </button>
        </div>
      )}
    </header>
  );
};

export default Header;
