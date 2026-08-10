import React, { useState, useEffect, useRef } from 'react';
import { Send, Play, AlertOctagon, CheckCircle2, ShieldAlert } from 'lucide-react';
import { dataAPI } from '../services/api';

export const RequestSimulator = ({ onRequestFired }) => {
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [bursting, setBursting] = useState(false);
  
  // Cooldown countdown state
  const [cooldown, setCooldown] = useState(0);
  const cooldownTimerRef = useRef(null);

  // Clear timer on unmount
  useEffect(() => {
    return () => {
      if (cooldownTimerRef.current) clearInterval(cooldownTimerRef.current);
    };
  }, []);

  // Handle countdown logic when cooldown changes
  useEffect(() => {
    if (cooldown > 0) {
      if (cooldownTimerRef.current) clearInterval(cooldownTimerRef.current);
      
      cooldownTimerRef.current = setInterval(() => {
        setCooldown(prev => {
          if (prev <= 1) {
            clearInterval(cooldownTimerRef.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
  }, [cooldown]);

  const triggerSingleRequest = async () => {
    setLoading(true);
    setResponse(null);
    try {
      const res = await dataAPI.getProtectedData();
      
      // Extract rate limiter headers
      const remaining = res.headers ? res.headers['x-ratelimit-remaining'] : null;
      const limit = res.headers ? res.headers['x-ratelimit-limit'] : null;

      setResponse({
        status: 200,
        statusText: 'OK',
        headers: {
          'Content-Type': 'application/json',
          'X-RateLimit-Limit': res.headers?.['x-ratelimit-limit'] || 'N/A',
          'X-RateLimit-Remaining': res.headers?.['x-ratelimit-remaining'] || 'N/A'
        },
        data: res.data
      });
      onRequestFired();
    } catch (err) {
      console.error('Request failed:', err);
      const errResponse = err.response;
      
      if (errResponse) {
        const retryAfter = errResponse.headers?.['retry-after'] || errResponse.data?.retryAfter || 0;
        if (retryAfter > 0) {
          setCooldown(parseInt(retryAfter, 10));
        }

        setResponse({
          status: errResponse.status,
          statusText: errResponse.status === 429 ? 'Too Many Requests' : 'Error',
          headers: {
            'Content-Type': 'application/json',
            'X-RateLimit-Limit': errResponse.headers?.['x-ratelimit-limit'] || 'N/A',
            'X-RateLimit-Remaining': errResponse.headers?.['x-ratelimit-remaining'] || '0',
            'Retry-After': retryAfter || 'N/A'
          },
          data: errResponse.data
        });
      } else {
        setResponse({
          status: 500,
          statusText: 'Network Error',
          headers: {},
          data: { success: false, message: 'Server is unreachable' }
        });
      }
      onRequestFired();
    } finally {
      setLoading(false);
    }
  };

  const triggerBurstRequest = async () => {
    setBursting(true);
    setResponse(null);
    const requestsCount = 15;
    const promises = [];

    // Trigger 15 parallel requests
    for (let i = 0; i < requestsCount; i++) {
      promises.push(
        dataAPI.getProtectedData()
          .then(res => ({ success: true, status: 200, res }))
          .catch(err => ({ success: false, status: err.response?.status || 500, err }))
      );
    }

    const results = await Promise.all(promises);
    onRequestFired();

    // Find the last completed response to display
    const lastResult = results[results.length - 1];
    
    // Calculate total allowed vs blocked in this burst
    const allowed = results.filter(r => r.success).length;
    const blocked = results.filter(r => r.status === 429).length;

    let finalResponseObj = {};

    if (!lastResult.success && lastResult.err?.response) {
      const errResponse = lastResult.err.response;
      const retryAfter = errResponse.headers?.['retry-after'] || errResponse.data?.retryAfter || 0;
      if (retryAfter > 0) {
        setCooldown(parseInt(retryAfter, 10));
      }

      finalResponseObj = {
        status: errResponse.status,
        statusText: 'Too Many Requests (Burst Exhausted)',
        headers: {
          'X-RateLimit-Limit': errResponse.headers?.['x-ratelimit-limit'] || 'N/A',
          'X-RateLimit-Remaining': '0',
          'Retry-After': retryAfter || 'N/A'
        },
        data: {
          burstSummary: `Fired ${requestsCount} parallel requests. Allowed: ${allowed}, Blocked: ${blocked}`,
          ...errResponse.data
        }
      };
    } else if (lastResult.success) {
      finalResponseObj = {
        status: 200,
        statusText: 'OK (Burst Succeeded)',
        headers: {
          'X-RateLimit-Limit': lastResult.res.headers?.['x-ratelimit-limit'] || 'N/A',
          'X-RateLimit-Remaining': lastResult.res.headers?.['x-ratelimit-remaining'] || 'N/A'
        },
        data: {
          burstSummary: `Fired ${requestsCount} parallel requests. Allowed: ${allowed}, Blocked: ${blocked}`,
          ...lastResult.res.data
        }
      };
    } else {
      finalResponseObj = {
        status: 500,
        statusText: 'Burst Failed',
        headers: {},
        data: { error: 'Unknown server exception' }
      };
    }

    setResponse(finalResponseObj);
    setBursting(false);
  };

  return (
    <div className="glass-card p-6 rounded-xl flex flex-col gap-6 border border-gray-800 h-full">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-800 pb-4">
        <h2 className="text-lg font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <Send className="h-5 w-5 text-[#66fcf1]" /> Request Sandbox
        </h2>
        
        {cooldown > 0 && (
          <span className="flex items-center gap-1.5 text-xs font-mono bg-red-950 bg-opacity-40 border border-red-500 border-opacity-40 text-red-400 py-1 px-2.5 rounded-full text-glow animate-pulse">
            <ShieldAlert className="h-3.5 w-3.5" /> Rate Blocked: {cooldown}s
          </span>
        )}
      </div>

      {/* Simulator buttons */}
      <div className="grid grid-cols-2 gap-4">
        <button
          onClick={triggerSingleRequest}
          disabled={loading || bursting || cooldown > 0}
          className={`glow-btn-primary flex items-center justify-center gap-2 py-3 cursor-pointer ${
            (loading || bursting || cooldown > 0) ? 'opacity-40 cursor-not-allowed transform-none' : ''
          }`}
        >
          <Send className="h-4 w-4" /> {loading ? 'Sending...' : 'Single Request'}
        </button>

        <button
          onClick={triggerBurstRequest}
          disabled={loading || bursting || cooldown > 0}
          className={`glow-btn flex items-center justify-center gap-2 py-3 cursor-pointer ${
            (loading || bursting || cooldown > 0) ? 'opacity-40 cursor-not-allowed transform-none' : ''
          }`}
        >
          <Play className="h-4 w-4" /> {bursting ? 'Spamming...' : 'Burst Test (x15)'}
        </button>
      </div>

      {/* Response Display Box */}
      <div className="flex-1 flex flex-col min-h-[220px]">
        <span className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
          HTTP Console Response
        </span>
        <div className="flex-1 bg-black bg-opacity-40 border border-gray-850 rounded-lg p-4 font-mono text-xs flex flex-col justify-between overflow-hidden">
          {response ? (
            <div className="flex flex-col h-full justify-between">
              {/* Status & Headers */}
              <div>
                <div className="flex items-center justify-between border-b border-gray-850 pb-2 mb-2">
                  <span className="text-gray-500">Status Code:</span>
                  <span className={`font-bold flex items-center gap-1 ${
                    response.status === 200 ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {response.status === 200 ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <AlertOctagon className="h-3.5 w-3.5" />
                    )}
                    {response.status} {response.statusText}
                  </span>
                </div>
                
                <div className="text-[11px] text-gray-400 space-y-1 mb-3">
                  {Object.entries(response.headers).map(([key, val]) => (
                    <div key={key} className="flex justify-between">
                      <span className="text-gray-600 font-semibold">{key}:</span>
                      <span className="text-gray-300">{val}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* JSON Body */}
              <div className="flex-1 bg-gray-950 bg-opacity-60 border border-gray-900 rounded p-2.5 overflow-y-auto max-h-[140px] text-gray-300">
                <pre>{JSON.stringify(response.data, null, 2)}</pre>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-gray-500 h-full text-center p-4">
              <ShieldAlert className="h-10 w-10 text-gray-700 mb-2" />
              <span>Console Idle</span>
              <p className="text-[10px] text-gray-600 mt-1 max-w-[200px]">
                Click buttons above to trigger live rate limited API calls.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RequestSimulator;
