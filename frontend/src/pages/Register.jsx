import React, { useState } from 'react';
import { authAPI } from '../services/api';
import { Shield, Key, Mail, User, ShieldAlert, CheckCircle } from 'lucide-react';

export const Register = ({ onAuthSuccess, onNavigateToLogin }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [plan, setPlan] = useState('free');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password) {
      setError('Please fill in all required fields');
      return;
    }
    
    setLoading(true);
    setError(null);
    try {
      const response = await authAPI.register(name, email, password, plan);
      if (response.success && response.data?.token) {
        setSuccess(true);
        localStorage.setItem('token', response.data.token);
        setTimeout(() => {
          onAuthSuccess(response.data);
        }, 1000);
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Registration failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="glass-card max-w-md w-full p-8 rounded-2xl border border-gray-800">
        
        {/* Branding header */}
        <div className="flex flex-col items-center mb-6">
          <div className="bg-[#66fcf1] bg-opacity-20 p-3 rounded-xl border border-[#66fcf1] border-opacity-40 mb-3">
            <Shield className="h-8 w-8 text-[#66fcf1] text-glow" />
          </div>
          <h2 className="text-2xl font-bold tracking-wider text-white">Create Developer Key</h2>
          <p className="text-xs text-gray-400 mt-1 text-center">
            Register to provision a credentials token for protected API calls.
          </p>
        </div>

        {/* Status Alerts */}
        {error && (
          <div className="flex items-center gap-2 bg-red-950 bg-opacity-40 border border-red-905 text-red-400 p-3 rounded-lg text-xs font-mono mb-4">
            <ShieldAlert className="h-4 w-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="flex items-center gap-2 bg-green-950 bg-opacity-40 border border-green-905 text-green-400 p-3 rounded-lg text-xs font-mono mb-4">
            <CheckCircle className="h-4 w-4 flex-shrink-0" />
            <span>Registration successful! Directing to console...</span>
          </div>
        )}

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
              Full Name
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500">
                <User className="h-4 w-4" />
              </span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                className="w-full bg-[#1f2833] bg-opacity-50 border border-gray-850 rounded-lg py-2.5 pl-10 pr-4 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#66fcf1] transition-colors"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500">
                <Mail className="h-4 w-4" />
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="john@example.com"
                className="w-full bg-[#1f2833] bg-opacity-50 border border-gray-850 rounded-lg py-2.5 pl-10 pr-4 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#66fcf1] transition-colors"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
              Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500">
                <Key className="h-4 w-4" />
              </span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#1f2833] bg-opacity-50 border border-gray-850 rounded-lg py-2.5 pl-10 pr-4 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#66fcf1] transition-colors"
                required
                minLength={6}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
              Service Plan Tier
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPlan('free')}
                className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-all ${
                  plan === 'free'
                    ? 'bg-gray-800 text-white border-gray-600'
                    : 'bg-[#1f2833] bg-opacity-20 border-gray-850 text-gray-500 hover:border-gray-800 hover:text-gray-400'
                }`}
              >
                Free Tier (10 rpm)
              </button>
              <button
                type="button"
                onClick={() => setPlan('premium')}
                className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-all ${
                  plan === 'premium'
                    ? 'bg-[#66fcf1] text-[#0b0c10] border-[#66fcf1]'
                    : 'bg-[#1f2833] bg-opacity-20 border-gray-850 text-gray-500 hover:border-gray-800 hover:text-gray-400'
                }`}
              >
                Premium Tier (100 rpm)
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full glow-btn-primary py-3 mt-2 flex items-center justify-center font-bold text-sm cursor-pointer"
          >
            {loading ? 'Registering...' : 'Provision Keys'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-xs text-gray-500">
            Already registered?{' '}
            <button
              onClick={onNavigateToLogin}
              className="text-[#66fcf1] hover:underline bg-transparent border-none p-0 cursor-pointer"
            >
              Sign In
            </button>
          </p>
        </div>

      </div>
    </div>
  );
};

export default Register;
