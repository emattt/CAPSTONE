import React, { useState, useEffect } from 'react';
import { Zap, Footprints, Battery } from 'lucide-react';
import { API_ENDPOINTS } from '../config';

export default function TotalEnergyWidget({ theme, isMobile = false }) {
  const [energyData, setEnergyData] = useState({
    totalEnergy: 0,
    totalFootsteps: 0,
    devicesChargeable: 0
  });
  const [powerData, setPowerData] = useState([
    { name: 'Grid Input', value: 0, color: '#10b981' },
    { name: 'Battery Storage', value: 0, color: '#3b82f6' },
    { name: 'Port Output', value: 0, color: '#f59e0b' },
    { name: 'System Load', value: 0, color: '#8b5cf6' }
  ]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch total energy
        const energyResponse = await fetch(API_ENDPOINTS.TOTAL_ENERGY);
        const energyResult = await energyResponse.json();
        
        if (energyResult.success) {
          setEnergyData({
            totalEnergy: energyResult.total_energy,
            totalFootsteps: energyResult.total_steps,
            devicesChargeable: energyResult.total_devices
          });
        }

        // Fetch power flow (only for mobile view)
        if (isMobile) {
          const powerResponse = await fetch(API_ENDPOINTS.POWER_FLOW);
          const powerResult = await powerResponse.json();
          
          if (powerResult.success) {
            setPowerData(powerResult.data);
          }
        }
        
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching total energy:', error);
        setIsLoading(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 2000); // Update every 2 seconds
    
    return () => clearInterval(interval);
  }, [isMobile]);

  if (isLoading) {
    return (
      <div className="h-full bg-white dark:bg-gray-800 rounded-xl shadow-lg border-2 border-emerald-500 dark:border-emerald-600 flex items-center justify-center">
        <p className="text-gray-500">Loading energy data...</p>
      </div>
    );
  }

  if (isMobile) {
    const totalValue = powerData.reduce((sum, item) => sum + item.value, 0);
    
    return (
      <div className="h-full bg-white dark:bg-gray-800 rounded-xl shadow-lg border-2 border-emerald-500 dark:border-emerald-600 overflow-hidden flex flex-col">
        {/* Total Energy Section */}
        <div className="p-2 flex-shrink-0">
          {/* Header matching FootTrafficWidget exactly */}
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-1.5">
              <div className="bg-gradient-to-br from-cyan-500 to-blue-600 p-1 rounded-lg">
                <Zap className="w-3 h-3 text-white" />
              </div>
              <div>
                <h3 className="text-xs font-black text-gray-800 dark:text-white">TOTAL ENERGY</h3>
                <p className="text-[10px] text-gray-500 dark:text-gray-400 font-bold">Cumulative Generation</p>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="flex items-stretch gap-2">
            {/* Left: Energy Value - Takes more space */}
            <div className="flex-1 flex flex-col items-center justify-center bg-gradient-to-br from-cyan-50 to-blue-50 dark:from-cyan-900/10 dark:to-blue-900/10 rounded-lg border border-cyan-200 dark:border-cyan-800 p-2">
              <div className="text-3xl font-black bg-gradient-to-r from-cyan-500 to-blue-600 bg-clip-text text-transparent leading-none">
                {energyData.totalEnergy.toFixed(1)}
              </div>
              <p className="text-[10px] text-gray-600 dark:text-gray-400 font-medium mt-0.5">kWh</p>
            </div>

            {/* Equal Sign - Smaller */}
            <div className="flex-shrink-0 flex items-center text-xl font-black text-gray-400 dark:text-gray-500">=</div>

            {/* Right: Additional Info Stacked - Narrower */}
            <div className="flex-shrink-0 flex flex-col gap-1" style={{ width: '90px' }}>
              <div className="flex-1 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg p-1 border border-purple-200 dark:border-purple-800 flex flex-col justify-center">
                <div className="flex items-center gap-0.5">
                  <Footprints className="w-2 h-2 text-purple-600 dark:text-purple-400" />
                  <p className="text-[9px] text-gray-600 dark:text-gray-400 font-semibold leading-none">Steps</p>
                </div>
                <p className="text-xs font-black text-purple-600 dark:text-purple-400 leading-none mt-0.5">
                  {(energyData.totalFootsteps / 1000000).toFixed(1)}M
                </p>
              </div>

              <div className="flex-1 bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/20 rounded-lg p-1 border border-orange-200 dark:border-orange-800 flex flex-col justify-center">
                <div className="flex items-center gap-0.5">
                  <Battery className="w-2 h-2 text-orange-600 dark:text-orange-400" />
                  <p className="text-[9px] text-gray-600 dark:text-gray-400 font-semibold leading-none">Devices</p>
                </div>
                <p className="text-xs font-black text-orange-600 dark:text-orange-400 leading-none mt-0.5">
                  {(energyData.devicesChargeable / 1000).toFixed(1)}K
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="h-px bg-gradient-to-r from-transparent via-emerald-300 dark:via-emerald-700 to-transparent flex-shrink-0"></div>

        {/* Power Flow Section */}
        <div className="p-2 pb-0 flex-shrink-0">
          {/* Header */}
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-1.5">
              <div className="bg-gradient-to-br from-purple-500 to-pink-600 p-1 rounded-lg">
                <Zap className="w-3 h-3 text-white" />
              </div>
              <div>
                <h3 className="text-xs font-black text-gray-800 dark:text-white">POWER FLOW</h3>
                <p className="text-[10px] text-gray-500 dark:text-gray-400 font-bold">Real-Time Distribution</p>
              </div>
            </div>
          </div>

          {/* Stacked Bar Chart */}
          <div className="space-y-1.5">
            {/* Bar */}
            <div className="h-8 bg-gray-100 dark:bg-gray-900/50 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden flex">
              {powerData.map((item, index) => {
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
                      <span className="text-white text-[10px] font-black drop-shadow-lg">
                        {percentage.toFixed(0)}%
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Legend - One Line */}
            <div className="flex flex-wrap gap-1.5 justify-center">
              {powerData.map((item, index) => (
                <div key={index} className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-sm flex-shrink-0" style={{ backgroundColor: item.color }}></div>
                  <span className="text-gray-700 dark:text-gray-300 text-[9px] font-medium">{item.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full bg-white dark:bg-gray-800 rounded-xl p-2 shadow-lg border-2 border-emerald-500 dark:border-emerald-600 flex flex-col">
      {/* CONSISTENT HEADER */}
      <div className="flex items-center justify-between mb-1.5 shrink-0">
        <div className="flex items-center gap-1.5">
          <div className="bg-gradient-to-br from-cyan-500 to-blue-600 p-1.5 rounded-lg">
            <Zap className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="text-xs font-black text-gray-800 dark:text-white">TOTAL ENERGY</h3>
            <p className="text-xs text-emerald-600 dark:text-emerald-400 font-bold">Cumulative Generation</p>
          </div>
        </div>
      </div>
      
      {/* Center: Energy Value - Takes remaining space */}
      <div className="flex-1 flex flex-col items-center justify-center">
        <div className="text-center">
          <div className="text-7xl font-black bg-gradient-to-r from-cyan-500 to-blue-600 bg-clip-text text-transparent mb-1">
            {energyData.totalEnergy.toFixed(1)}
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 font-bold">kWh</p>
          <p className="text-xs text-gray-400 dark:text-gray-500 font-medium mt-1">equivalent to</p>
        </div>
      </div>

      {/* Bottom: Additional Info - Grid - Matching FootTrafficWidget stats size */}
      <div className="grid grid-cols-2 gap-1 mt-1.5 shrink-0">
        <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg p-1 border border-purple-200 dark:border-purple-800 text-center">
          <p className="text-xs text-gray-600 dark:text-gray-400">Steps</p>
          <p className="text-sm font-black text-purple-600 dark:text-purple-400">
            {(energyData.totalFootsteps / 1000000).toFixed(1)}M
          </p>
        </div>

        <div className="bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/20 rounded-lg p-1 border border-orange-200 dark:border-orange-800 text-center">
          <p className="text-xs text-gray-600 dark:text-gray-400">Devices</p>
          <p className="text-sm font-black text-orange-600 dark:text-orange-400">
            {(energyData.devicesChargeable / 1000).toFixed(1)}K
          </p>
        </div>
      </div>
    </div>
  );
}