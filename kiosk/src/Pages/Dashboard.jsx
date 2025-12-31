import React, { useState, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import TotalEnergyWidget from '../Components/TotalEnergyWidget';
import FootTrafficWidget from '../Components/FootTrafficWidget';
import WeeklyEnergyWidget from '../Components/WeeklyEnergyWidget';
import PowerFlowWidget from '../Components/PowerFlowWidget';
import History from './History';

export default function Dashboard({ ports, onBack, isMobile, theme }) {
  // Mobile/Tablet View - Single Page Layout with proper padding for navbar
  if (isMobile) {
    return (
      <div className="h-full flex flex-col overflow-hidden bg-gray-50 dark:bg-gray-900">
        {/* Main Content - Scrollable with bottom padding for navbar */}
        <div className="flex-1 overflow-y-auto p-3">
          <div className="flex flex-col gap-3" style={{ paddingBottom: '80px' }}>
            {/* Total Energy with Power Flow - Fixed height */}
            <div style={{ height: '240px' }}>
              <TotalEnergyWidget theme={theme} isMobile={true} />
            </div>

            {/* Foot Traffic Prediction - Fixed height */}
            <div style={{ height: '220px' }}>
              <FootTrafficWidget theme={theme} mode="detailed" isMobile={true} />
            </div>

            {/* Weekly Energy - Fixed height */}
            <div style={{ height: '220px' }}>
              <WeeklyEnergyWidget theme={theme} isDesktop={false} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Desktop View - Original layout with smaller gaps and NO DATE RANGE
  return (
    <div className="h-full flex flex-col overflow-hidden bg-gray-50 dark:bg-gray-900">
      {/* Simplified Header - Only Back Button */}
      <div className="shrink-0 p-2 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
        <div className="flex items-center">
          {onBack && (
            <button onClick={onBack} className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg border border-gray-200 dark:border-gray-600 transition-all">
              <ArrowLeft className="w-3 h-3 text-gray-600 dark:text-gray-300" />
              <span className="text-xs font-bold text-gray-800 dark:text-white">Back to Home</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Content - Original layout with smaller gaps */}
      <div className="flex-1 overflow-auto p-2">
        <div className="h-full max-w-[1600px] mx-auto flex gap-2">
          
          {/* Left Column - 25% width */}
          <div className="flex flex-col gap-2" style={{ width: '25%', minWidth: '220px' }}>
            {/* Total Energy - 50% height */}
            <div style={{ height: 'calc(50% - 4px)' }}>
              <TotalEnergyWidget theme={theme} />
            </div>
            
            {/* Power Flow - 50% height */}
            <div style={{ height: 'calc(50% - 4px)' }}>
              <PowerFlowWidget theme={theme} isDesktop={true} />
            </div>
          </div>

          {/* Middle Column - 50% width */}
          <div className="flex flex-col gap-2" style={{ width: '50%', minWidth: '400px' }}>
            {/* Foot Traffic - 50% height - Explicitly pass isMobile={false} for desktop */}
            <div style={{ height: 'calc(50% - 4px)' }}>
              <FootTrafficWidget theme={theme} mode="detailed" isMobile={false} />
            </div>
            
            {/* Weekly Energy - 50% height */}
            <div style={{ height: 'calc(50% - 4px)' }}>
              <WeeklyEnergyWidget theme={theme} isDesktop={true} />
            </div>
          </div>

          {/* Right Column - History - 25% width, 100% height */}
          <div style={{ width: '25%', minWidth: '220px' }}>
            <History isInDashboard={true} />
          </div>

        </div>
      </div>
    </div>
  );
}