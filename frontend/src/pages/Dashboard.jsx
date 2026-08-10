import React, { useEffect, useState } from 'react';
import useAnalytics from '../hooks/useAnalytics';
import Header from '../components/Header';
import AnalyticsCard from '../components/AnalyticsCard';
import AlgorithmSelector from '../components/AlgorithmSelector';
import RequestSimulator from '../components/RequestSimulator';
import ChartSection from '../components/ChartSection';
import { authAPI } from '../services/api';
import { 
  BarChart3, 
  CheckCircle, 
  XCircle, 
  Users, 
  ShieldCheck, 
  Settings, 
  AlertTriangle,
  FileSpreadsheet
} from 'lucide-react';

export const Dashboard = ({ onLogout }) => {
  const [currentUser, setCurrentUser] = useState(null);
  
  // Initialize our analytics custom hook (polls every 3 seconds)
  const {
    analytics,
    loading,
    error,
    refresh,
    switchAlgorithm,
    changeUserPlan,
    resetStats
  } = useAnalytics(3000);

  // Fetch current user details
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await authAPI.getMe();
        if (res.success) {
          setCurrentUser(res.data);
        }
      } catch (err) {
        console.error('Failed to retrieve user profile:', err);
      }
    };
    fetchUser();
  }, []);

  // Handle changing user plan tier
  const handlePlanChange = async (newPlan) => {
    const result = await changeUserPlan(newPlan);
    if (result.success && result.data) {
      setCurrentUser(prev => prev ? { ...prev, plan: result.data.plan } : prev);
      refresh();
    } else {
      alert(result.message || 'Failed to update plan');
    }
  };

  // Handle switching algorithm
  const handleAlgorithmChange = async (newAlgo) => {
    const result = await switchAlgorithm(newAlgo);
    if (!result.success) {
      alert(result.message);
    }
  };

  // Handle global reset
  const handleReset = async () => {
    if (window.confirm('Are you sure you want to clear all request telemetry and reset rate limits?')) {
      const result = await resetStats();
      if (result.success) {
        refresh();
      } else {
        alert(result.message);
      }
    }
  };

  if (loading && !analytics) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-[#66fcf1]">
        <Settings className="h-10 w-10 animate-spin mb-4 text-glow" />
        <span className="font-mono text-sm tracking-widest">CONNECTING TO ANALYTICS ENGINE...</span>
      </div>
    );
  }

  const metrics = analytics?.metrics || {
    totalRequests: 0,
    allowedRequests: 0,
    blockedRequests: 0,
    activeUsers: 0
  };

  const userMetrics = analytics?.userMetrics || [];
  const timeSeries = analytics?.timeSeries || [];
  const activeAlgo = analytics?.currentAlgorithm || 'fixed-window';

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-7xl mx-auto flex flex-col gap-6">
      
      {/* Header Panel */}
      <Header 
        user={currentUser} 
        onLogout={onLogout} 
        onPlanChange={handlePlanChange} 
      />

      {/* Connection Failure Warning */}
      {error && (
        <div className="flex items-center gap-3 bg-red-950 bg-opacity-40 border border-red-500 border-opacity-30 text-red-400 p-4 rounded-xl text-xs font-mono">
          <AlertTriangle className="h-5 w-5 flex-shrink-0 animate-pulse" />
          <div>
            <h5 className="font-bold">TELEMETRY POLLING FAILURE</h5>
            <p className="text-gray-400 mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <AnalyticsCard
          title="Total Hits"
          value={metrics.totalRequests}
          icon={BarChart3}
          borderClass="border-blue-500"
          colorClass="text-blue-400"
          subText="Cumulative endpoint hits"
        />
        <AnalyticsCard
          title="Allowed Traffic"
          value={metrics.allowedRequests}
          icon={CheckCircle}
          borderClass="border-[#66fcf1]"
          colorClass="text-[#66fcf1]"
          subText={`${metrics.totalRequests > 0 ? ((metrics.allowedRequests / metrics.totalRequests) * 100).toFixed(1) : 0}% success rate`}
        />
        <AnalyticsCard
          title="Blocked Traffic"
          value={metrics.blockedRequests}
          icon={XCircle}
          borderClass="border-red-500"
          colorClass="text-red-400"
          subText={`${metrics.totalRequests > 0 ? ((metrics.blockedRequests / metrics.totalRequests) * 100).toFixed(1) : 0}% blocked (429)`}
        />
        <AnalyticsCard
          title="Active Sandbox Users"
          value={metrics.activeUsers}
          icon={Users}
          borderClass="border-purple-500"
          colorClass="text-purple-400"
          subText="Last 5 minutes telemetry"
        />
      </div>

      {/* Control Panel and Tester Console */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AlgorithmSelector
          currentAlgorithm={activeAlgo}
          onAlgorithmChange={handleAlgorithmChange}
          userPlan={currentUser?.plan || 'free'}
          onPlanChange={handlePlanChange}
          onReset={handleReset}
        />
        <RequestSimulator onRequestFired={refresh} />
      </div>

      {/* Telemetry Charts */}
      <ChartSection timeSeries={timeSeries} metrics={metrics} />

      {/* User Telemetry Logs Table */}
      <div className="glass-card p-6 rounded-xl border border-gray-800 mb-8">
        <div className="flex items-center gap-2 mb-4 border-b border-gray-800 pb-3">
          <FileSpreadsheet className="h-5 w-5 text-[#66fcf1]" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">User Telemetry Audit Log</h3>
        </div>

        <div className="overflow-x-auto">
          {userMetrics.length > 0 ? (
            <table className="w-full text-left font-mono text-xs border-collapse">
              <thead>
                <tr className="border-b border-gray-850 text-gray-500 text-[10px] uppercase">
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4 text-center">Allowed</th>
                  <th className="py-3 px-4 text-center">Blocked</th>
                  <th className="py-3 px-4 text-center">Total Requests</th>
                  <th className="py-3 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-900 text-gray-300">
                {userMetrics.map((userLog) => {
                  const isCurrent = currentUser && userLog.userId === currentUser._id;
                  return (
                    <tr 
                      key={userLog.userId} 
                      className={`hover:bg-gray-850 hover:bg-opacity-30 transition-colors ${
                        isCurrent ? 'bg-[#66fcf1] bg-opacity-5 border-l-2 border-[#66fcf1]' : ''
                      }`}
                    >
                      <td className="py-3 px-4 font-bold text-white flex items-center gap-1.5">
                        {userLog.name}
                        {isCurrent && (
                          <span className="text-[9px] bg-[#66fcf1] text-[#0b0c10] px-1 rounded font-bold font-sans">
                            YOU
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-gray-400">{userLog.email}</td>
                      <td className="py-3 px-4 text-center text-green-400 font-semibold">
                        {userLog.allowed}
                      </td>
                      <td className="py-3 px-4 text-center text-red-400 font-semibold">
                        {userLog.blocked}
                      </td>
                      <td className="py-3 px-4 text-center">{userLog.total}</td>
                      <td className="py-3 px-4 text-right">
                        <span className="inline-flex items-center gap-1 text-[10px] font-sans font-semibold text-green-400 bg-green-500 bg-opacity-10 px-2 py-0.5 rounded-full border border-green-500 border-opacity-35">
                          <ShieldCheck className="h-3 w-3" /> active
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div className="text-center py-6 text-gray-550">
              No user activity logs available. Trigger API requests in the Sandbox above to record audit logs.
            </div>
          )}
        </div>
      </div>

    </div>
  );
};

export default Dashboard;
