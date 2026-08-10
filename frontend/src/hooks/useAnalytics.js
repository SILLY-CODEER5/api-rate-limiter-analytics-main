import { useState, useEffect, useCallback, useRef } from 'react';
import { analyticsAPI, configAPI, authAPI } from '../services/api';

export const useAnalytics = (pollingIntervalMs = 3000) => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Keep track of polling timer
  const pollingTimerRef = useRef(null);

  const fetchAnalytics = useCallback(async (showLoading = false) => {
    if (showLoading) setLoading(true);
    try {
      const response = await analyticsAPI.getAnalytics();
      if (response.success) {
        setAnalytics(response.data);
        setError(null);
      }
    } catch (err) {
      console.error('Error fetching analytics:', err);
      setError(err.response?.data?.message || 'Failed to load analytics telemetry');
    } finally {
      if (showLoading) setLoading(false);
    }
  }, []);

  // Set up polling
  useEffect(() => {
    // Initial fetch
    fetchAnalytics(true);

    pollingTimerRef.current = setInterval(() => {
      fetchAnalytics(false);
    }, pollingIntervalMs);

    return () => {
      if (pollingTimerRef.current) {
        clearInterval(pollingTimerRef.current);
      }
    };
  }, [fetchAnalytics, pollingIntervalMs]);

  // Handle switching algorithm
  const switchAlgorithm = async (newAlgorithm) => {
    try {
      const response = await configAPI.updateAlgorithm(newAlgorithm);
      if (response.success) {
        // Optimistically update algorithm in state
        setAnalytics(prev => prev ? { ...prev, currentAlgorithm: newAlgorithm } : prev);
        // Trigger immediate fetch
        fetchAnalytics(false);
        return { success: true, message: response.message };
      }
    } catch (err) {
      console.error('Error switching algorithm:', err);
      return { 
        success: false, 
        message: err.response?.data?.message || 'Failed to switch rate-limiting algorithm' 
      };
    }
  };

  // Handle changing user plan (interactive testing helper)
  const changeUserPlan = async (newPlan) => {
    try {
      const response = await authAPI.updatePlan(newPlan);
      if (response.success) {
        // Trigger immediate fetch to reflect active user count or updates
        fetchAnalytics(false);
        return { success: true, data: response.data };
      }
    } catch (err) {
      console.error('Error changing user plan:', err);
      return { 
        success: false, 
        message: err.response?.data?.message || 'Failed to update user plan' 
      };
    }
  };

  // Handle resetting analytics metrics and rate limits
  const resetStats = async () => {
    try {
      const response = await analyticsAPI.resetAnalytics();
      if (response.success) {
        fetchAnalytics(false);
        return { success: true, message: response.message };
      }
    } catch (err) {
      console.error('Error resetting analytics:', err);
      return {
        success: false,
        message: err.response?.data?.message || 'Failed to reset analytics'
      };
    }
  };

  return {
    analytics,
    loading,
    error,
    refresh: () => fetchAnalytics(false),
    switchAlgorithm,
    changeUserPlan,
    resetStats
  };
};

export default useAnalytics;
