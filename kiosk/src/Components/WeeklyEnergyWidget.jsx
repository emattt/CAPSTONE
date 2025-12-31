import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid } from 'recharts';
import { TrendingUp } from 'lucide-react';
import { API_ENDPOINTS } from '../config';

export default function WeeklyEnergyWidget({ theme, isDesktop = false }) {
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Get current day name
  const today = new Date();
  const currentDayName = today.toLocaleDateString('en-US', { weekday: 'short' });

  useEffect(() => {
    const fetchWeeklyData = async () => {
      try {
        const response = await fetch(API_ENDPOINTS.WEEKLY_ENERGY);
        const result = await response.json();
        
        if (result.success && result.data.length > 0) {
          setData(result.data);
        } else {
          // Use placeholder if no data
          const placeholderData = [];
          for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            placeholderData.push({
              dayName: date.toLocaleDateString('en-US', { weekday: 'short' }),
              dateStr: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
              energy: 0,
              sessions: 0,
              efficiency: 0
            });
          }
          setData(placeholderData);
        }
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching weekly energy:', error);
        setIsLoading(false);
      }
    };

    fetchWeeklyData();
    const interval = setInterval(fetchWeeklyData, 60000); // Update every minute
    
    return () => clearInterval(interval);
  }, []);

  if (isLoading) {
    return (
      <div className="h-full bg-white dark:bg-gray-800 rounded-xl p-2 shadow-lg border-2 border-emerald-500 dark:border-emerald-600 flex items-center justify-center">
        <p className="text-gray-500">Loading weekly data...</p>
      </div>
    );
  }

  const totalWeekly = data.reduce((sum, item) => sum + item.energy, 0).toFixed(1);
  const avgDaily = data.length > 0 ? (totalWeekly / data.length).toFixed(1) : '0.0';
  const totalSessions = data.reduce((sum, item) => sum + item.sessions, 0);

  const getColor = (dayName, value) => {
    // Highlight today's bar with special color
    if (dayName === currentDayName) {
      return '#0ea5e9'; // Cyan for today
    }
    // Regular colors based on value
    if (value >= 10) return '#059669';
    if (value >= 8.5) return '#10b981';
    return '#34d399';
  };

  // Custom Tooltip to show date
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white dark:bg-gray-800 border-2 border-emerald-500 rounded-lg p-2 shadow-lg">
          <p className="text-xs font-bold text-gray-800 dark:text-white">{data.dayName}</p>
          <p className="text-xs text-gray-600 dark:text-gray-400">{data.dateStr}</p>
          <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 mt-1">
            {data.energy} kWh
          </p>
          <p className="text-xs text-gray-600 dark:text-gray-400">
            {data.sessions} sessions
          </p>
        </div>
      );
    }
    return null;
  };

  if (isDesktop) {
    return (
      <div className="h-full bg-white dark:bg-gray-800 rounded-xl p-2 shadow-lg border-2 border-emerald-500 dark:border-emerald-600 flex flex-col">
        {/* CONSISTENT HEADER */}
        <div className="flex items-center justify-between mb-1.5 shrink-0">
          <div className="flex items-center gap-1.5">
            <div className="bg-gradient-to-br from-emerald-500 to-green-600 p-1.5 rounded-lg">
              <TrendingUp className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="text-xs font-black text-gray-800 dark:text-white">WEEKLY ENERGY</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 font-bold">Last 7 Days</p>
            </div>
          </div>
        </div>
        
        <div className="flex-1 min-h-0" style={{ paddingTop: '10px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#374151' : '#e5e7eb'} opacity={0.3} />
              <XAxis 
                dataKey="dayName" 
                tick={({ x, y, payload }) => {
                  const isToday = payload.value === currentDayName;
                  const dayData = data.find(d => d.dayName === payload.value);
                  return (
                    <g transform={`translate(${x},${y})`}>
                      <text 
                        x={0} 
                        y={0} 
                        dy={10} 
                        textAnchor="middle" 
                        fill={isToday ? '#0ea5e9' : (theme === 'dark' ? '#9ca3af' : '#6b7280')}
                        fontSize={10}
                        fontWeight={isToday ? 'bold' : 600}
                      >
                        {payload.value}
                      </text>
                      <text 
                        x={0} 
                        y={0} 
                        dy={22} 
                        textAnchor="middle" 
                        fill={isToday ? '#0ea5e9' : (theme === 'dark' ? '#6b7280' : '#9ca3af')}
                        fontSize={8}
                        fontWeight={isToday ? 'bold' : 'normal'}
                      >
                        {dayData?.dateStr}
                      </text>
                    </g>
                  );
                }}
              />
              <YAxis 
                tick={{ fontSize: 10, fill: theme === 'dark' ? '#9ca3af' : '#6b7280', fontWeight: 600 }} 
                label={{ value: 'kWh', angle: -90, position: 'insideLeft', fill: theme === 'dark' ? '#9ca3af' : '#6b7280', fontSize: 10 }} 
                domain={[0, 'dataMax + 2']}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="energy" name="Energy Generated" radius={[8, 8, 0, 0]} maxBarSize={60}>
                {data.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={getColor(entry.dayName, entry.energy)}
                    stroke={entry.dayName === currentDayName ? '#0284c7' : 'none'}
                    strokeWidth={entry.dayName === currentDayName ? 2 : 0}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* SMALLEST STATS - More compact */}
        <div className="grid grid-cols-3 gap-0.5 mt-1.5 shrink-0">
          <div className="text-center p-0.5 bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20 rounded border border-emerald-200 dark:border-emerald-800">
            <p className="text-[9px] text-gray-600 dark:text-gray-400 font-semibold leading-tight">Total</p>
            <p className="text-sm font-black text-emerald-600 dark:text-emerald-400 leading-tight">{totalWeekly}</p>
            <p className="text-[8px] text-gray-500 dark:text-gray-400 leading-tight">kWh</p>
          </div>
          <div className="text-center p-0.5 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded border border-blue-200 dark:border-blue-800">
            <p className="text-[9px] text-gray-600 dark:text-gray-400 font-semibold leading-tight">Sessions</p>
            <p className="text-sm font-black text-blue-600 dark:text-blue-400 leading-tight">{totalSessions}</p>
            <p className="text-[8px] text-gray-500 dark:text-gray-400 leading-tight">total</p>
          </div>
          <div className="text-center p-0.5 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded border border-purple-200 dark:border-purple-800">
            <p className="text-[9px] text-gray-600 dark:text-gray-400 font-semibold leading-tight">Avg</p>
            <p className="text-sm font-black text-purple-600 dark:text-purple-400 leading-tight">{avgDaily}</p>
            <p className="text-[8px] text-gray-500 dark:text-gray-400 leading-tight">kWh</p>
          </div>
        </div>
      </div>
    );
  }

  // Mobile version
  return (
    <div className="h-full bg-white dark:bg-gray-800 rounded-xl p-2 border-2 border-emerald-500 dark:border-emerald-600 shadow-lg flex flex-col">
      {/* Compact header */}
      <div className="flex items-center justify-between mb-1.5 shrink-0">
        <div className="flex items-center gap-1.5">
          <div className="bg-gradient-to-br from-emerald-500 to-green-600 p-1 rounded-lg">
            <TrendingUp className="w-3 h-3 text-white" />
          </div>
          <div>
            <h3 className="text-xs font-black text-gray-800 dark:text-white">WEEKLY ENERGY</h3>
            <p className="text-[10px] text-gray-500 dark:text-gray-400 font-bold">Last 7 Days</p>
          </div>
        </div>
      </div>

      {/* Graph - Takes most space */}
      <div className="flex-1 bg-gray-50 dark:bg-gray-900/50 rounded-lg p-1.5 border border-gray-200 dark:border-gray-700 min-h-0 mb-1.5">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 5, right: 5, left: 4, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#374151' : '#e5e7eb'} opacity={0.3} />
            <XAxis 
              dataKey="dayName" 
              axisLine={false} 
              tickLine={false}
              height={20}
              tick={({ x, y, payload }) => {
                const isToday = payload.value === currentDayName;
                return (
                  <text 
                    x={x} 
                    y={y + 10} 
                    textAnchor="middle" 
                    fill={isToday ? '#0ea5e9' : (theme === 'dark' ? '#9ca3af' : '#6b7280')}
                    fontSize={9}
                    fontWeight={isToday ? 'bold' : 'normal'}
                  >
                    {payload.value}
                  </text>
                );
              }}
            />
            <YAxis 
              tick={{ fontSize: 9, fill: theme === 'dark' ? '#9ca3af' : '#6b7280', fontWeight: 600 }}
              width={20}
              domain={[0, 'dataMax + 2']}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="energy" radius={[6, 6, 0, 0]} maxBarSize={40}>
              {data.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={getColor(entry.dayName, entry.energy)}
                  stroke={entry.dayName === currentDayName ? '#0284c7' : 'none'}
                  strokeWidth={entry.dayName === currentDayName ? 2 : 0}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Compact stats at bottom */}
      <div className="grid grid-cols-3 gap-1 shrink-0">
        <div className="text-center p-1 bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20 rounded border border-emerald-200 dark:border-emerald-800">
          <p className="text-[9px] text-gray-600 dark:text-gray-400 font-semibold leading-tight">Total</p>
          <p className="text-xs font-black text-emerald-600 dark:text-emerald-400 leading-tight">{totalWeekly}</p>
        </div>
        <div className="text-center p-1 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded border border-blue-200 dark:border-blue-800">
          <p className="text-[9px] text-gray-600 dark:text-gray-400 font-semibold leading-tight">Sessions</p>
          <p className="text-xs font-black text-blue-600 dark:text-blue-400 leading-tight">{totalSessions}</p>
        </div>
        <div className="text-center p-1 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded border border-purple-200 dark:border-purple-800">
          <p className="text-[9px] text-gray-600 dark:text-gray-400 font-semibold leading-tight">Avg</p>
          <p className="text-xs font-black text-purple-600 dark:text-purple-400 leading-tight">{avgDaily}</p>
        </div>
      </div>
    </div>
  );
}