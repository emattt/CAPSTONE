import React, { useState, useEffect } from 'react';
import { Zap } from 'lucide-react';
import { API_ENDPOINTS } from '../config';

export default function PowerFlowWidget({ theme, isDesktop = false }) {
  const [data, setData] = useState([
    { name: 'Grid Input', value: 0, color: '#10b981' },
    { name: 'Battery Storage', value: 0, color: '#3b82f6' },
    { name: 'Port Output', value: 0, color: '#f59e0b' },
    { name: 'System Load', value: 0, color: '#8b5cf6' }
  ]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchPowerFlow = async () => {
      try {
        const response = await fetch(API_ENDPOINTS.POWER_FLOW);
        const result = await response.json();
        
        if (result.success) {
          setData(result.data);
        }
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching power flow:', error);
        setIsLoading(false);
      }
    };

    fetchPowerFlow();
    const interval = setInterval(fetchPowerFlow, 2500); // Update every 2.5 seconds
    
    return () => clearInterval(interval);
  }, []);

  const totalValue = data.reduce((sum, item) => sum + item.value, 0);

  if (isLoading) {
    return (
      <div className="h-full bg-white dark:bg-gray-800 rounded-xl p-2 shadow-lg border-2 border-emerald-500 dark:border-emerald-600 flex items-center justify-center">
        <p className="text-gray-500">Loading power flow...</p>
      </div>
    );
  }

  if (isDesktop) {
    return (
      <div className="h-full bg-white dark:bg-gray-800 rounded-xl p-2 shadow-lg border-2 border-emerald-500 dark:border-emerald-600 flex flex-col">
        {/* CONSISTENT HEADER */}
        <div className="flex items-center justify-between mb-1.5 shrink-0">
          <div className="flex items-center gap-1.5">
            <div className="bg-gradient-to-br from-purple-500 to-pink-600 p-1.5 rounded-lg">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="text-xs font-black text-gray-800 dark:text-white">POWER FLOW</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 font-bold">Real-Time Allocation</p>
            </div>
          </div>
        </div>

        {/* Stacked Bar Chart */}
        <div className="flex-1 flex flex-col justify-center space-y-2">
          {/* Bar */}
          <div className="h-16 bg-gray-100 dark:bg-gray-900/50 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden flex">
            {data.map((item, index) => {
              const percentage = totalValue > 0 ? (item.value / totalValue) * 100 : 0;
              return (
                <div
                  key={index}
                  className="relative flex items-center justify-center transition-all duration-500"
                  style={{ 
                    width: `${percentage}%`,
                    backgroundColor: item.color
                  }}
                >
                  {percentage > 10 && (
                    <span className="text-white text-sm font-black drop-shadow-lg">
                      {percentage.toFixed(0)}%
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Legend */}
        <div className="grid grid-cols-2 gap-1 shrink-0 mt-2">
          {data.map((item, index) => (
            <div key={index} className="flex items-center justify-between bg-gray-50 dark:bg-gray-900/50 rounded-lg px-1.5 py-1 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-1">
                <div className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ backgroundColor: item.color }}></div>
                <span className="text-gray-700 dark:text-gray-300 text-xs font-medium truncate">{item.name}</span>
              </div>
              <span className="text-xs font-bold text-gray-800 dark:text-white">{item.value.toFixed(1)}%</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Mobile version
  return (
    <div className="h-full bg-white dark:bg-gray-800 rounded-xl p-3 border border-gray-200 dark:border-gray-700 shadow-lg flex flex-col">
      <div className="flex items-center justify-between mb-2 shrink-0">
        <div>
          <h3 className="text-sm font-bold text-gray-800 dark:text-white">POWER FLOW</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400">Distribution</p>
        </div>
        <Zap className="w-4 h-4 text-yellow-500 animate-pulse" />
      </div>

      <div className="space-y-2">
        {/* Bar */}
        <div className="h-12 bg-gray-100 dark:bg-gray-900/50 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden flex">
          {data.map((item, index) => {
            const percentage = totalValue > 0 ? (item.value / totalValue) * 100 : 0;
            return (
              <div
                key={index}
                className="relative flex items-center justify-center transition-all duration-500"
                style={{ 
                  width: `${percentage}%`,
                  backgroundColor: item.color
                }}
              >
                {percentage > 10 && (
                  <span className="text-white text-xs font-black drop-shadow-lg">
                    {percentage.toFixed(0)}%
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Legend - One Line */}
        <div className="flex flex-wrap gap-1.5 justify-center">
          {data.map((item, index) => (
            <div key={index} className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-sm flex-shrink-0" style={{ backgroundColor: item.color }}></div>
              <span className="text-gray-700 dark:text-gray-300 text-[10px] font-medium">{item.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}