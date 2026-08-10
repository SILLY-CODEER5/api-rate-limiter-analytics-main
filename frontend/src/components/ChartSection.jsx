import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { BarChart, Bar } from 'recharts';
import { Activity, PieChart as PieIcon } from 'lucide-react';

export const ChartSection = ({ timeSeries = [], metrics = { allowedRequests: 0, blockedRequests: 0 } }) => {
  // Pie chart data formatting
  const pieData = [
    { name: 'Allowed Requests', value: metrics.allowedRequests || 0 },
    { name: 'Blocked Requests', value: metrics.blockedRequests || 0 }
  ];

  const PIE_COLORS = ['#66fcf1', '#f87171']; // Cyan and Red

  const hasRequests = (metrics.allowedRequests + metrics.blockedRequests) > 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Time Series Chart */}
      <div className="glass-card p-6 rounded-xl border border-gray-800 lg:col-span-2">
        <div className="flex items-center gap-2 mb-4 border-b border-gray-800 pb-3">
          <Activity className="h-5 w-5 text-[#66fcf1]" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">Requests Over Time (RPM)</h3>
        </div>
        
        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={timeSeries}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
              <XAxis 
                dataKey="time" 
                stroke="#4a5568" 
                fontSize={9}
                tickLine={false} 
              />
              <YAxis 
                stroke="#4a5568" 
                fontSize={10}
                tickLine={false} 
                allowDecimals={false}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: '#1f2833',
                  borderColor: 'rgba(102, 252, 241, 0.2)',
                  borderRadius: '8px',
                  color: '#ffffff',
                  fontSize: '11px',
                  fontFamily: 'monospace'
                }}
              />
              <Legend 
                wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }}
                iconSize={10}
              />
              <Line 
                type="monotone" 
                dataKey="total" 
                name="Total Requests" 
                stroke="#c5c6c7" 
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
              <Line 
                type="monotone" 
                dataKey="allowed" 
                name="Allowed" 
                stroke="#66fcf1" 
                strokeWidth={2}
                dot={false}
              />
              <Line 
                type="monotone" 
                dataKey="blocked" 
                name="Blocked (429)" 
                stroke="#f87171" 
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Allowed vs Blocked Ratio Chart */}
      <div className="glass-card p-6 rounded-xl border border-gray-800">
        <div className="flex items-center gap-2 mb-4 border-b border-gray-800 pb-3">
          <PieIcon className="h-5 w-5 text-[#66fcf1]" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">Traffic Composition</h3>
        </div>

        <div className="h-[280px] w-full flex flex-col justify-center items-center">
          {hasRequests ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="45%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{
                    backgroundColor: '#1f2833',
                    borderColor: 'rgba(102, 252, 241, 0.2)',
                    borderRadius: '8px',
                    color: '#ffffff',
                    fontSize: '11px',
                    fontFamily: 'monospace'
                  }}
                />
                <Legend 
                  verticalAlign="bottom"
                  align="center"
                  wrapperStyle={{ fontSize: '10px', paddingBottom: '10px' }}
                  iconSize={10}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center text-gray-500 h-full text-center p-4">
              <PieIcon className="h-10 w-10 text-gray-700 mb-2" />
              <span>No Traffic Logged</span>
              <p className="text-[10px] text-gray-600 mt-1 max-w-[180px]">
                Initiate requests in the Sandbox to view the telemetry breakdown.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChartSection;
