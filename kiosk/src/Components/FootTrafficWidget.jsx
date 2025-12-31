import React, { useState, useRef, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Activity, ChevronLeft, ChevronRight } from 'lucide-react';
import { API_ENDPOINTS } from '../config';

export default function FootTrafficWidget({ theme, mode = 'compact', isMobile = false }) {
  const [allData, setAllData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [scrollIndex, setScrollIndex] = useState(0);
  const itemsPerView = 8;
  
  const chartRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  // Fetch foot traffic data from API
  useEffect(() => {
    const fetchFootTraffic = async () => {
      try {
        const response = await fetch(API_ENDPOINTS.FOOT_TRAFFIC);
        const result = await response.json();
        
        if (result.success && result.data.length > 0) {
          setAllData(result.data);
        } else {
          // Use placeholder if no data yet
          setAllData([
            { time: '00:00', actual: 145, predicted: 150, accuracy: 96.7 },
            { time: '01:00', actual: 98, predicted: 95, accuracy: 96.9 },
            { time: '02:00', actual: 89, predicted: 85, accuracy: 95.5 },
            { time: '03:00', actual: 76, predicted: 80, accuracy: 95.0 },
            { time: '04:00', actual: 123, predicted: 120, accuracy: 97.6 },
            { time: '05:00', actual: 189, predicted: 185, accuracy: 97.9 },
            { time: '06:00', actual: 234, predicted: 240, accuracy: 97.5 },
            { time: '07:00', actual: 312, predicted: 310, accuracy: 99.4 },
            { time: '08:00', actual: 445, predicted: 440, accuracy: 98.9 },
            { time: '09:00', actual: 398, predicted: 405, accuracy: 98.3 },
            { time: '10:00', actual: 378, predicted: 375, accuracy: 99.2 },
            { time: '11:00', actual: 421, predicted: 425, accuracy: 99.1 },
            { time: '12:00', actual: 512, predicted: 520, accuracy: 98.5 },
            { time: '13:00', actual: 467, predicted: 460, accuracy: 98.5 },
            { time: '14:00', actual: 489, predicted: 485, accuracy: 99.2 },
            { time: '15:00', actual: 501, predicted: 505, accuracy: 99.2 },
            { time: '16:00', actual: 523, predicted: 530, accuracy: 98.7 },
            { time: '17:00', actual: 478, predicted: 475, accuracy: 99.4 },
            { time: '18:00', actual: 456, predicted: 450, accuracy: 98.7 },
            { time: '19:00', actual: 389, predicted: 395, accuracy: 98.5 },
            { time: '20:00', actual: 298, predicted: 305, accuracy: 97.7 },
            { time: '21:00', actual: 234, predicted: 230, accuracy: 98.3 },
            { time: '22:00', actual: 167, predicted: 170, accuracy: 98.2 },
            { time: '23:00', actual: 134, predicted: 130, accuracy: 97.0 },
          ]);
        }
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching foot traffic:', error);
        // Use placeholder on error
        setAllData([
          { time: '00:00', actual: 145, predicted: 150, accuracy: 96.7 },
          { time: '01:00', actual: 98, predicted: 95, accuracy: 96.9 },
          { time: '02:00', actual: 89, predicted: 85, accuracy: 95.5 },
          { time: '03:00', actual: 76, predicted: 80, accuracy: 95.0 },
          { time: '04:00', actual: 123, predicted: 120, accuracy: 97.6 },
          { time: '05:00', actual: 189, predicted: 185, accuracy: 97.9 },
          { time: '06:00', actual: 234, predicted: 240, accuracy: 97.5 },
          { time: '07:00', actual: 312, predicted: 310, accuracy: 99.4 },
          { time: '08:00', actual: 445, predicted: 440, accuracy: 98.9 },
          { time: '09:00', actual: 398, predicted: 405, accuracy: 98.3 },
          { time: '10:00', actual: 378, predicted: 375, accuracy: 99.2 },
          { time: '11:00', actual: 421, predicted: 425, accuracy: 99.1 },
          { time: '12:00', actual: 512, predicted: 520, accuracy: 98.5 },
          { time: '13:00', actual: 467, predicted: 460, accuracy: 98.5 },
          { time: '14:00', actual: 489, predicted: 485, accuracy: 99.2 },
          { time: '15:00', actual: 501, predicted: 505, accuracy: 99.2 },
          { time: '16:00', actual: 523, predicted: 530, accuracy: 98.7 },
          { time: '17:00', actual: 478, predicted: 475, accuracy: 99.4 },
          { time: '18:00', actual: 456, predicted: 450, accuracy: 98.7 },
          { time: '19:00', actual: 389, predicted: 395, accuracy: 98.5 },
          { time: '20:00', actual: 298, predicted: 305, accuracy: 97.7 },
          { time: '21:00', actual: 234, predicted: 230, accuracy: 98.3 },
          { time: '22:00', actual: 167, predicted: 170, accuracy: 98.2 },
          { time: '23:00', actual: 134, predicted: 130, accuracy: 97.0 },
        ]);
        setIsLoading(false);
      }
    };

    fetchFootTraffic();
    
    // Refresh every 60 seconds (ML updates hourly but we check for new data)
    const interval = setInterval(fetchFootTraffic, 60000);
    
    return () => clearInterval(interval);
  }, []);

  const maxScroll = Math.max(0, allData.length - itemsPerView);
  const visibleData = allData.slice(scrollIndex, scrollIndex + itemsPerView);
  const currentActual = Math.round(visibleData[visibleData.length - 1]?.actual || 0);
  const currentPrediction = Math.round(visibleData[visibleData.length - 1]?.predicted || 0);
  
  const overallAccuracy = allData.length > 0 
    ? (allData.reduce((sum, item) => sum + item.accuracy, 0) / allData.length).toFixed(1)
    : '0.0';

  const handleScroll = (e) => {
    if (!e.target.scrollWidth || !e.target.clientWidth) return;
    const scrollPercentage = e.target.scrollLeft / (e.target.scrollWidth - e.target.clientWidth);
    const newIndex = Math.round(scrollPercentage * maxScroll);
    if (newIndex !== scrollIndex) {
      setScrollIndex(newIndex);
    }
  };

  // Touch and mouse handlers for smooth dragging
  const handleMouseDown = (e) => {
    if (!chartRef.current) return;
    setIsDragging(true);
    setStartX(e.pageX - chartRef.current.offsetLeft);
    setScrollLeft(chartRef.current.scrollLeft);
  };

  const handleTouchStart = (e) => {
    if (!chartRef.current) return;
    setIsDragging(true);
    setStartX(e.touches[0].pageX - chartRef.current.offsetLeft);
    setScrollLeft(chartRef.current.scrollLeft);
  };

  const handleMouseMove = (e) => {
    if (!isDragging || !chartRef.current) return;
    e.preventDefault();
    const x = e.pageX - chartRef.current.offsetLeft;
    const walk = (x - startX) * 2;
    chartRef.current.scrollLeft = scrollLeft - walk;
  };

  const handleTouchMove = (e) => {
    if (!isDragging || !chartRef.current) return;
    const x = e.touches[0].pageX - chartRef.current.offsetLeft;
    const walk = (x - startX) * 2;
    chartRef.current.scrollLeft = scrollLeft - walk;
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="h-full bg-white dark:bg-gray-800 rounded-xl p-2 border-2 border-emerald-500 dark:border-emerald-600 shadow-lg flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500 mx-auto mb-2"></div>
          <p className="text-sm text-gray-500">Loading predictions...</p>
        </div>
      </div>
    );
  }

  // Mobile View - Dashboard mobile
  if (isMobile) {
    return (
      <div className="h-full bg-white dark:bg-gray-800 rounded-xl p-2 border-2 border-emerald-500 dark:border-emerald-600 shadow-lg flex flex-col">
        {/* Header with Legend */}
        <div className="flex items-center justify-between mb-1.5 flex-shrink-0">
          <div className="flex items-center gap-1.5">
            <div className="bg-gradient-to-br from-emerald-500 to-cyan-500 p-1 rounded-lg">
              <Activity className="w-3 h-3 text-white" />
            </div>
            <div>
              <h3 className="text-xs font-black text-gray-800 dark:text-white">ML PREDICTION</h3>
              <p className="text-[10px] text-gray-500 dark:text-gray-400 font-bold">AI Footsteps Forecasting</p>
            </div>
          </div>
          
          {/* Legend */}
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-1">
              <div className="w-2.5 h-0.5 bg-blue-500"></div>
              <span className="text-[8px] text-gray-600 dark:text-gray-400 font-medium">Prediction</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-2.5 h-0.5 bg-emerald-500"></div>
              <span className="text-[8px] text-gray-600 dark:text-gray-400 font-medium">Actual</span>
            </div>
          </div>
        </div>

        {/* Graph - Flex grow to take available space */}
        <div className="flex-1 bg-gray-50 dark:bg-gray-900/50 rounded-lg border border-gray-200 dark:border-gray-700 mb-1.5 relative overflow-hidden min-h-0">
          {/* Drag indicator */}
          <div className="absolute top-1 right-1 z-10 bg-blue-500/80 text-white text-[8px] px-1.5 py-0.5 rounded flex items-center gap-0.5">
            <ChevronLeft className="w-2 h-2" />
            <span>Drag</span>
            <ChevronRight className="w-2 h-2" />
          </div>

          {/* Scrollable chart */}
          <div 
            ref={chartRef}
            className="h-full overflow-x-auto overflow-y-hidden hide-scrollbar cursor-grab active:cursor-grabbing touch-pan-x"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            style={{ 
              scrollSnapType: 'x proximity',
              WebkitOverflowScrolling: 'touch'
            }}
          >
            <div style={{ minWidth: '900px', height: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={allData} margin={{ top: 10, right: 10, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#374151' : '#e5e7eb'} opacity={0.3} />
                  <XAxis 
                    dataKey="time"
                    tick={{ fontSize: 9, fill: theme === 'dark' ? '#9ca3af' : '#6b7280' }}
                    height={20}
                  />
                  <YAxis 
                    domain={[0, 600]}
                    tick={{ fontSize: 9, fill: theme === 'dark' ? '#9ca3af' : '#6b7280' }}
                    width={20}
                  />
                  <Tooltip
                    contentStyle={{ 
                      backgroundColor: theme === 'dark' ? '#1f2937' : 'rgba(255, 255, 255, 0.95)', 
                      border: '2px solid #3b82f6', 
                      borderRadius: '8px', 
                      fontSize: '10px',
                      padding: '6px',
                      boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                    }}
                    formatter={(value, name) => [
                      `${Math.round(value)} people`, 
                      name === 'actual' ? 'Actual' : 'Prediction'
                    ]}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="predicted"
                    name="Prediction"
                    stroke="#3b82f6" 
                    strokeWidth={2.5} 
                    dot={{ fill: '#3b82f6', r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="actual"
                    name="Actual"
                    stroke="#10b981" 
                    strokeWidth={2.5} 
                    dot={{ fill: '#10b981', r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-1 flex-shrink-0">
          <div className="text-center p-1 bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20 rounded border border-emerald-200 dark:border-emerald-800">
            <p className="text-[9px] text-gray-600 dark:text-gray-400 font-semibold leading-tight">Accuracy</p>
            <p className="text-xs font-black text-emerald-600 dark:text-emerald-400 leading-tight">{overallAccuracy}%</p>
          </div>
          <div className="text-center p-1 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded border border-blue-200 dark:border-blue-800">
            <p className="text-[9px] text-gray-600 dark:text-gray-400 font-semibold leading-tight">Current</p>
            <p className="text-xs font-black text-blue-600 dark:text-blue-400 leading-tight">{currentActual}</p>
          </div>
          <div className="text-center p-1 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded border border-purple-200 dark:border-purple-800">
            <p className="text-[9px] text-gray-600 dark:text-gray-400 font-semibold leading-tight">Prediction</p>
            <p className="text-xs font-black text-purple-600 dark:text-purple-400 leading-tight">{currentPrediction}</p>
          </div>
        </div>

        <style jsx>{`
          .hide-scrollbar {
            scrollbar-width: none;
            -ms-overflow-style: none;
          }
          .hide-scrollbar::-webkit-scrollbar {
            display: none;
          }
        `}</style>
      </div>
    );
  }

  // Kiosk Homepage - Compact Mode
  if (mode === 'compact') {
    return (
      <div className="h-full bg-white dark:bg-gray-800 rounded-xl p-2 border border-gray-200 dark:border-gray-700 shadow-lg flex flex-col overflow-hidden">
        <div className="flex items-center justify-between mb-1.5 shrink-0">
          <div>
            <h3 className="text-xs font-bold text-gray-800 dark:text-white">ML PREDICTION</h3>
            <p className="text-[10px] text-gray-500 dark:text-gray-400">AI Footsteps Forecasting</p>
          </div>
          <div className="flex items-center gap-1 bg-emerald-50 dark:bg-emerald-900/20 px-1.5 py-0.5 rounded-lg border border-emerald-500">
            <Activity className="w-2.5 h-2.5 text-emerald-600 dark:text-emerald-400" />
            <p className="text-xs text-emerald-600 dark:text-emerald-400 font-black">{overallAccuracy}%</p>
          </div>
        </div>

        {/* Current Values - Inline */}
        <div className="flex gap-2 mb-1 shrink-0">
          <div className="flex items-center gap-1 bg-emerald-50 dark:bg-emerald-900/10 rounded px-2 py-0.5 border border-emerald-200 dark:border-emerald-800">
            <p className="text-[9px] text-gray-600 dark:text-gray-400">Current:</p>
            <p className="text-xs font-black text-emerald-600 dark:text-emerald-400">{currentActual}</p>
          </div>
          <div className="flex items-center gap-1 bg-blue-50 dark:bg-blue-900/10 rounded px-2 py-0.5 border border-blue-200 dark:border-blue-800">
            <p className="text-[9px] text-gray-600 dark:text-gray-400">Prediction:</p>
            <p className="text-xs font-black text-blue-600 dark:text-blue-400">{currentPrediction}</p>
          </div>
        </div>

        {/* Fixed Legend */}
        <div className="flex items-center justify-center gap-3 mb-1 shrink-0">
          <div className="flex items-center gap-1">
            <div className="w-4 h-0.5 bg-blue-500"></div>
            <span className="text-[9px] text-gray-600 dark:text-gray-400">Prediction</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-4 h-0.5 bg-emerald-500"></div>
            <span className="text-[9px] text-gray-600 dark:text-gray-400">Actual</span>
          </div>
        </div>

        {/* Touchscreen-optimized scrollable graph */}
        <div className="flex-1 min-h-0">
          <div 
            ref={chartRef}
            className="h-full bg-gray-50 dark:bg-gray-900/50 rounded-lg border border-gray-200 dark:border-gray-700 overflow-x-auto overflow-y-hidden hide-scrollbar cursor-grab active:cursor-grabbing touch-pan-x"
            onScroll={handleScroll}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            style={{ 
              scrollSnapType: 'x proximity',
              WebkitOverflowScrolling: 'touch'
            }}
          >
            <div style={{ minWidth: '700px', height: '100%', padding: '10px 0' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={visibleData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#374151' : '#d1d5db'} opacity={0.3} />
                  <XAxis 
                    dataKey="time" 
                    tick={{ fontSize: 10, fill: '#6b7280' }}
                    height={20}
                  />
                  <YAxis 
                    domain={[0, 600]}
                    tick={{ fontSize: 10, fill: '#6b7280' }}
                  />
                  <Tooltip
                    contentStyle={{ 
                      backgroundColor: theme === 'dark' ? '#1f2937' : 'rgba(255, 255, 255, 0.95)', 
                      border: '2px solid #3b82f6', 
                      borderRadius: '8px', 
                      fontSize: '11px',
                      padding: '8px',
                      boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                    }}
                    formatter={(value, name) => [
                      `${Math.round(value)} people`, 
                      name === 'actual' ? 'Actual' : 'ML Prediction'
                    ]}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="predicted"
                    name="Prediction"
                    stroke="#3b82f6" 
                    strokeWidth={3} 
                    dot={{ fill: '#3b82f6', r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="actual"
                    name="Actual"
                    stroke="#10b981" 
                    strokeWidth={3} 
                    dot={{ fill: '#10b981', r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Scroll indicator dots */}
        <div className="flex justify-center gap-1 mt-1 shrink-0">
          {Array.from({ length: Math.ceil(allData.length / itemsPerView) }).map((_, idx) => (
            <div
              key={idx}
              className={`h-1 rounded-full transition-all ${
                Math.floor(scrollIndex / itemsPerView) === idx
                  ? 'w-4 bg-emerald-500'
                  : 'w-1 bg-gray-300 dark:bg-gray-600'
              }`}
            />
          ))}
        </div>

        <style jsx>{`
          .hide-scrollbar {
            scrollbar-width: none;
            -ms-overflow-style: none;
          }
          .hide-scrollbar::-webkit-scrollbar {
            display: none;
          }
        `}</style>
      </div>
    );
  }

  // Desktop/Dashboard Mode
  return (
    <div className="h-full bg-white dark:bg-gray-800 rounded-xl p-2 shadow-lg border-2 border-emerald-500 dark:border-emerald-600 flex flex-col">
      {/* CONSISTENT HEADER */}
      <div className="flex items-center justify-between mb-1.5 shrink-0">
        <div className="flex items-center gap-1.5">
          <div className="bg-gradient-to-br from-emerald-500 to-cyan-500 p-1.5 rounded-lg">
            <Activity className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="text-xs font-black text-gray-800 dark:text-white">ML PREDICTION VS ACTUAL</h3>
            <p className="text-xs text-emerald-600 dark:text-emerald-400 font-bold">AI Footsteps Forecasting</p>
          </div>
        </div>
      </div>
      
      <div className="flex-1 min-h-0" style={{ paddingTop: '10px' }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={allData}>
            <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#374151' : '#e5e7eb'} opacity={0.3} />
            <XAxis 
              dataKey="time" 
              tick={{ fontSize: 9, fill: theme === 'dark' ? '#9ca3af' : '#6b7280' }}
              stroke={theme === 'dark' ? '#4b5563' : '#9ca3af'}
            />
            <YAxis 
              tick={{ fontSize: 9, fill: theme === 'dark' ? '#9ca3af' : '#6b7280' }}
              stroke={theme === 'dark' ? '#4b5563' : '#9ca3af'}
              label={{ value: 'Traffic', angle: -90, position: 'insideLeft', fill: theme === 'dark' ? '#9ca3af' : '#6b7280', fontSize: 10 }}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: theme === 'dark' ? '#1f2937' : '#ffffff', 
                borderColor: '#10b981',
                border: '2px solid',
                borderRadius: '8px',
                padding: '8px',
                fontSize: '10px'
              }}
              formatter={(value, name) => [
                `${Math.round(value)} people`, 
                name === 'actual' ? 'Actual' : 'Prediction'
              ]}
            />
            <Line 
              type="monotone" 
              dataKey="predicted" 
              name="ML Prediction"
              stroke="#3b82f6" 
              strokeWidth={2} 
              dot={{ fill: '#3b82f6', r: 2 }}
              activeDot={{ r: 4 }}
            />
            <Line 
              type="monotone" 
              dataKey="actual"
              name="Actual Traffic"
              stroke="#10b981" 
              strokeWidth={2} 
              dot={{ fill: '#10b981', r: 2 }}
              activeDot={{ r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Smaller Accuracy Stats */}
      <div className="grid grid-cols-3 gap-1 mt-1.5 shrink-0">
        <div className="text-center p-1 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg border border-emerald-200 dark:border-emerald-800">
          <p className="text-xs text-gray-600 dark:text-gray-400">Average</p>
          <p className="text-sm font-black text-emerald-600 dark:text-emerald-400">{overallAccuracy}%</p>
        </div>
        <div className="text-center p-1 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
          <p className="text-xs text-gray-600 dark:text-gray-400">Current</p>
          <p className="text-sm font-black text-blue-600 dark:text-blue-400">{currentActual}</p>
        </div>
        <div className="text-center p-1 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
          <p className="text-xs text-gray-600 dark:text-gray-400">Prediction</p>
          <p className="text-sm font-black text-purple-600 dark:text-purple-400">{currentPrediction}</p>
        </div>
      </div>
    </div>
  );
}