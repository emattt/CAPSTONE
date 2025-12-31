import React, { useRef, useState, useEffect } from 'react';
import { Power } from 'lucide-react';
import { API_ENDPOINTS } from '../config';

export default function PortStatusWidget({ ports: propsPorts }) {
  const scrollContainerRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);
  const [ports, setPorts] = useState(propsPorts || []);

  // Fetch ports status from API
  useEffect(() => {
    const fetchPortsStatus = async () => {
      try {
        const response = await fetch(API_ENDPOINTS.PORTS_STATUS);
        const result = await response.json();
        
        if (result.success) {
          setPorts(result.ports);
        }
      } catch (error) {
        console.error('Error fetching ports status:', error);
      }
    };

    fetchPortsStatus();
    
    // Update every 2 seconds
    const interval = setInterval(fetchPortsStatus, 2000);
    
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const scrollPosition = container.scrollLeft;
      const itemWidth = container.scrollWidth / ports.length;
      const index = Math.round(scrollPosition / itemWidth);
      setCurrentIndex(index);
    };

    container.addEventListener('scroll', handleScroll);
    return () => container.removeEventListener('scroll', handleScroll);
  }, [ports.length]);

  // Touch and mouse handlers for smooth dragging
  const handleMouseDown = (e) => {
    setIsDragging(true);
    setStartX(e.pageX - scrollContainerRef.current.offsetLeft);
    setScrollLeft(scrollContainerRef.current.scrollLeft);
  };

  const handleTouchStart = (e) => {
    setIsDragging(true);
    setStartX(e.touches[0].pageX - scrollContainerRef.current.offsetLeft);
    setScrollLeft(scrollContainerRef.current.scrollLeft);
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    e.preventDefault();
    const x = e.pageX - scrollContainerRef.current.offsetLeft;
    const walk = (x - startX) * 2;
    scrollContainerRef.current.scrollLeft = scrollLeft - walk;
  };

  const handleTouchMove = (e) => {
    if (!isDragging) return;
    const x = e.touches[0].pageX - scrollContainerRef.current.offsetLeft;
    const walk = (x - startX) * 2;
    scrollContainerRef.current.scrollLeft = scrollLeft - walk;
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  return (
    <div className="h-full bg-white dark:bg-gray-800 rounded-xl p-2 border border-gray-200 dark:border-gray-700 shadow-lg flex flex-col">
      <div className="flex items-center justify-between mb-2 shrink-0">
        <div>
          <h3 className="text-xs font-bold text-gray-800 dark:text-white">PORT STATUS</h3>
          <p className="text-[10px] text-gray-500 dark:text-gray-400">Charging Ports Information</p>
        </div>
        <div className="w-2 h-2 bg-cyan-500 rounded-full animate-pulse"></div>
      </div>

      {/* Touchscreen-optimized Horizontal Snap Scrollable Container */}
      <div 
        ref={scrollContainerRef}
        className="flex-1 overflow-x-auto overflow-y-hidden snap-x snap-mandatory hide-scrollbar cursor-grab active:cursor-grabbing touch-pan-x" 
        style={{ 
          minHeight: 0, 
          scrollPaddingLeft: '0px',
          scrollSnapType: 'x mandatory',
          WebkitOverflowScrolling: 'touch'
        }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div className="flex h-full">
          {ports.map((port) => (
            <div 
              key={port.id} 
              className="snap-start snap-always h-full flex items-center justify-center p-1 flex-shrink-0"
              style={{ width: '100%' }}
            >
              <div 
                className={`w-full h-full rounded-lg p-2 border-2 transition-all flex flex-col ${
                  port.status === 'Charging' 
                    ? 'bg-emerald-50 dark:bg-emerald-900/10 border-emerald-500' 
                    : 'bg-gray-50 dark:bg-gray-900/50 border-gray-300 dark:border-gray-600'
                }`}
              >
                {/* Port Header */}
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-1.5">
                    <div className={`p-1 rounded-lg ${
                      port.status === 'Charging' 
                        ? 'bg-emerald-500' 
                        : 'bg-gray-400'
                    }`}>
                      <Power className="w-3 h-3 text-white" />
                    </div>
                    <span className="text-sm font-black text-gray-800 dark:text-white">
                      PORT {port.id}
                    </span>
                  </div>
                  
                  <div className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                    port.status === 'Charging' 
                      ? 'bg-emerald-500 text-white' 
                      : 'bg-gray-400 dark:bg-gray-600 text-white'
                  }`}>
                    {port.status === 'Charging' ? 'ACTIVE' : 'IDLE'}
                  </div>
                </div>

                {/* Port Details Grid */}
                <div className="grid grid-cols-2 gap-1 text-xs">
                  <div>
                    <p className="text-[10px] text-gray-500 dark:text-gray-400">Energy</p>
                    <p className="text-xs font-bold text-gray-800 dark:text-white">{port.energyOutput.toFixed(2)} kWh</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-500 dark:text-gray-400">Time</p>
                    <p className="text-xs font-bold text-gray-800 dark:text-white">
                      {Math.floor(port.timeSpent / 60)}m {port.timeSpent % 60}s
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-500 dark:text-gray-400">Voltage</p>
                    <p className="text-xs font-bold text-gray-800 dark:text-white">{port.voltage}V</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-500 dark:text-gray-400">Current</p>
                    <p className="text-xs font-bold text-gray-800 dark:text-white">{port.current}A</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Port Indicator Dots */}
      <div className="flex items-center justify-center gap-1 mt-1.5 shrink-0">
        {ports.map((_, index) => (
          <div 
            key={index}
            className={`h-1.5 rounded-full transition-all ${
              currentIndex === index 
                ? 'w-4 bg-cyan-500' 
                : 'w-1.5 bg-gray-300 dark:bg-gray-600'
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