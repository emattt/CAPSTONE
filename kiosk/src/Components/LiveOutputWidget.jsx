import React, { useState, useEffect } from 'react';
import { ResponsiveContainer, LineChart, Line, YAxis, Tooltip } from 'recharts';
import { Zap } from 'lucide-react';
import { API_ENDPOINTS } from '../config';

export default function LiveOutputWidget() {
  const [data, setData] = useState(
    Array.from({ length: 25 }, (_, i) => ({
      name: i,
      value: 0,
    }))
  );
  const [liveVoltage, setLiveVoltage] = useState(0);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const fetchLiveOutput = async () => {
      try {
        const response = await fetch(API_ENDPOINTS.LIVE_OUTPUT);
        const result = await response.json();
        
        if (result.success) {
          const newVal = result.voltage; // Use voltage instead of power_output
          setIsConnected(true);
          
          // Update chart data
          setData(prev => [...prev.slice(1), { 
            name: prev[prev.length - 1].name + 1, 
            value: newVal 
          }]);
          
          // Update live voltage display
          setLiveVoltage(newVal.toFixed(2));
        }
      } catch (error) {
        console.error('Error fetching live output:', error);
        setIsConnected(false);
        // Keep last known value on error
      }
    };

    // Initial fetch
    fetchLiveOutput();

    // Fetch every 1 second
    const interval = setInterval(fetchLiveOutput, 1000);
    
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="h-full bg-white dark:bg-gray-800 rounded-xl p-2 border border-gray-200 dark:border-gray-700 shadow-lg flex flex-col">
      <div className="flex items-center justify-between mb-1.5 shrink-0">
        <div>
          <h3 className="text-xs font-bold text-gray-800 dark:text-white">LIVE VOLTAGE OUTPUT</h3>
          <p className="text-[10px] text-gray-500 dark:text-gray-400">Real-time piezo generation</p>
        </div>
        <div className="flex items-center gap-1 bg-cyan-50 dark:bg-cyan-900/20 px-1.5 py-0.5 rounded-lg border border-cyan-500">
          <Zap className={`w-2.5 h-2.5 text-cyan-600 dark:text-cyan-400 ${isConnected ? 'animate-pulse' : ''}`} />
          <p className="text-xs text-cyan-600 dark:text-cyan-400 font-black">{liveVoltage}V</p>
        </div>
      </div>

      <div className="flex-1 bg-gray-50 dark:bg-gray-900/50 rounded-lg p-2 border border-gray-200 dark:border-gray-700 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
            <YAxis hide domain={[0, 2]} />
            <Tooltip
              contentStyle={{ 
                backgroundColor: "rgba(255, 255, 255, 0.95)", 
                border: "1px solid #06b6d4", 
                borderRadius: "8px", 
                fontSize: "10px",
                boxShadow: "0 4px 6px rgba(0,0,0,0.1)"
              }}
              formatter={(value) => [`${Number(value).toFixed(2)}V`, 'Voltage']}
            />
            <Line 
              type="monotone" 
              dataKey="value" 
              stroke="#06b6d4" 
              strokeWidth={3} 
              dot={false} 
              isAnimationActive={false} 
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
