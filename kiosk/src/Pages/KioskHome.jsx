import React, { useState, useEffect } from 'react';
import { Zap, BarChart3, Info, X, Power, CheckCircle, XCircle } from 'lucide-react';
import LiveOutputWidget from '../Components/LiveOutputWidget';
import FootTrafficWidget from '../Components/FootTrafficWidget';
import PortStatusWidget from '../Components/PortStatusWidget';
import { API_ENDPOINTS } from '../config';

export default function KioskHome({ onStartCharging, onNavigate, isMobile, showPortSelectionModal, onClosePortSelection, onPortSelect, theme }) {
  const [showThankYou, setShowThankYou] = useState(false);
  const [selectedPortId, setSelectedPortId] = useState(null);
  const [ports, setPorts] = useState([]);
  const [energyStats, setEnergyStats] = useState({
    totalEnergy: 0,
    availablePorts: 0
  });

  // Fetch ports status
  useEffect(() => {
    const fetchPorts = async () => {
      try {
        const response = await fetch(API_ENDPOINTS.PORTS_STATUS);
        const result = await response.json();
        
        if (result.success) {
          setPorts(result.ports);
          const available = result.ports.filter(p => p.status === 'Available').length;
          setEnergyStats(prev => ({ ...prev, availablePorts: available }));
        }
      } catch (error) {
        console.error('Error fetching ports:', error);
      }
    };

    fetchPorts();
    const interval = setInterval(fetchPorts, 2000);
    
    return () => clearInterval(interval);
  }, []);

  // Fetch total energy
  useEffect(() => {
    const fetchEnergy = async () => {
      try {
        const response = await fetch(API_ENDPOINTS.TOTAL_ENERGY);
        const result = await response.json();
        
        if (result.success) {
          setEnergyStats(prev => ({ ...prev, totalEnergy: result.total_energy }));
        }
      } catch (error) {
        console.error('Error fetching energy:', error);
      }
    };

    fetchEnergy();
    const interval = setInterval(fetchEnergy, 5000);
    
    return () => clearInterval(interval);
  }, []);

  const handleTapToStart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onStartCharging) {
      onStartCharging();
    }
  };

  const handlePortSelectWithThankYou = async (portId) => {
    setSelectedPortId(portId);
    
    try {
      // Call API to update port status
      const response = await fetch(API_ENDPOINTS.PORTS_STATUS, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          port_id: portId,
          status: 'Charging'
        })
      });
      
      const result = await response.json();
      
      if (result.success) {
        // Call the original onPortSelect to update local state
        if (onPortSelect) {
          onPortSelect(portId);
        }
        
        // Show thank you popup
        setShowThankYou(true);
        
        // Hide after 3 seconds and redirect to home
        setTimeout(() => {
          setShowThankYou(false);
          setSelectedPortId(null);
          if (onClosePortSelection) {
            onClosePortSelection();
          }
        }, 3000);
      } else {
        alert('Failed to start charging. Please try again.');
      }
    } catch (error) {
      console.error('Error updating port:', error);
      alert('Connection error. Please try again.');
    }
  };

  return (
    <div className="h-full flex flex-col lg:flex-row gap-2 p-2 bg-gray-50 dark:bg-gray-900 relative overflow-auto">
      
      {/* Left: Main CTA */}
      <div className="flex-1 flex flex-col justify-center items-center bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700 shadow-lg relative overflow-hidden">
        
        {/* Thank You Popup - Covers entire left side */}
        {showThankYou && (
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500 via-cyan-500 to-blue-600 rounded-xl z-50 flex flex-col items-center justify-center p-6 animate-fade-in">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-white/20 backdrop-blur-lg rounded-full mb-4 animate-bounce">
                <CheckCircle className="w-12 h-12 text-white" />
              </div>
              
              <h2 className="text-3xl font-black text-white mb-3">
                THANK YOU!
              </h2>
              
              <p className="text-lg text-white/90 mb-4">
                Port {selectedPortId} is now active
              </p>
              
              <div className="bg-white/20 backdrop-blur-lg rounded-xl p-4 border border-white/30">
                <p className="text-base text-white font-medium mb-1">
                  Your device is now charging
                </p>
                <p className="text-sm text-white/80">
                  Powered by clean, renewable energy from footsteps
                </p>
              </div>
              
              <div className="mt-4 flex items-center justify-center gap-2">
                <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                <p className="text-xs text-white/70">Returning to home...</p>
              </div>
            </div>
          </div>
        )}
        
        {!showPortSelectionModal ? (
          <>
            <div className="text-center mb-3">
              <div className="inline-flex items-center justify-center mb-2">
                <div className="bg-gradient-to-br from-cyan-500 to-blue-600 p-2 rounded-xl shadow-xl">
                  <Zap className="w-8 h-8 text-white" />
                </div>
              </div>
              <h1 className="text-3xl font-black tracking-wider mb-1 text-gray-800 dark:text-white">
                PULSE<span className="bg-gradient-to-r from-cyan-500 to-blue-600 bg-clip-text text-transparent">STEP</span>
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                CHARGE THE FUTURE, ONE STEP AT A TIME
              </p>
            </div>

            <button 
              type="button"
              onClick={handleTapToStart} 
              className="group relative w-full max-w-sm mb-3 cursor-pointer"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-xl blur-xl opacity-75 group-hover:opacity-100 transition-opacity"></div>
              <div className="relative bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 rounded-xl py-6 px-4 transition-all duration-300 transform group-hover:scale-105 shadow-2xl">
                <div className="flex items-center justify-center gap-3">
                  <Zap className="w-8 h-8 text-white animate-pulse" />
                  <span className="text-2xl font-black text-white">TAP TO START</span>
                </div>
                <p className="text-sm text-white/90 mt-2 font-medium">
                  Begin your charging session
                </p>
              </div>
            </button>

            <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-3 border border-gray-200 dark:border-gray-600 mb-3 w-full max-w-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 ${energyStats.availablePorts > 0 ? 'bg-emerald-500' : 'bg-red-500'} rounded-full animate-pulse`}></div>
                  <span className="text-base font-bold text-gray-800 dark:text-white">Available Ports</span>
                </div>
                <span className="text-3xl font-black bg-gradient-to-r from-emerald-500 to-cyan-500 bg-clip-text text-transparent">
                  {energyStats.availablePorts}/3
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 w-full max-w-sm mb-3">
              <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-3 border border-gray-200 dark:border-gray-600 text-center">
                <div className="text-2xl font-black bg-gradient-to-r from-emerald-500 to-green-600 bg-clip-text text-transparent">
                  {energyStats.totalEnergy.toFixed(1)}
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400 font-medium">kWh Generated</p>
              </div>
              <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-3 border border-gray-200 dark:border-gray-600 text-center">
                <div className="text-2xl font-black bg-gradient-to-r from-cyan-500 to-blue-600 bg-clip-text text-transparent">
                  100%
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400 font-medium">Free Charging</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 w-full max-w-sm">
              <button 
                type="button"
                onClick={() => onNavigate && onNavigate('dashboard')} 
                className="flex items-center justify-center gap-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-600 transition-all"
              >
                <BarChart3 className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                <span className="text-sm font-bold text-gray-800 dark:text-white">Dashboard</span>
              </button>
              <button 
                type="button"
                onClick={() => onNavigate && onNavigate('about')} 
                className="flex items-center justify-center gap-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-600 transition-all"
              >
                <Info className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span className="text-sm font-bold text-gray-800 dark:text-white">About</span>
              </button>
            </div>
          </>
        ) : (
          <div className="absolute inset-0 bg-white dark:bg-gray-800 rounded-xl p-4 overflow-auto z-10">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-black text-gray-800 dark:text-white">SELECT PORT</h2>
                <p className="text-xs text-gray-600 dark:text-gray-400">Choose an available port</p>
              </div>
              <button 
                type="button"
                onClick={onClosePortSelection}
                className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-600 transition-all"
              >
                <X className="w-5 h-5 text-gray-700 dark:text-gray-300" />
              </button>
            </div>

            <div className="space-y-3">
              {ports.map((port) => {
                const isAvailable = port.status === 'Available';
                
                return (
                  <button
                    key={port.id}
                    type="button"
                    disabled={!isAvailable}
                    onClick={() => isAvailable && handlePortSelectWithThankYou(port.id)}
                    className={`w-full rounded-lg p-4 transition-all duration-300 border-2 ${
                      isAvailable
                        ? 'bg-emerald-50 dark:bg-emerald-900/10 border-emerald-500 hover:bg-emerald-100 dark:hover:bg-emerald-900/20 cursor-pointer hover:scale-102 shadow-lg'
                        : 'bg-red-50 dark:bg-red-900/10 border-red-300 dark:border-red-800 cursor-not-allowed opacity-60'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center ${
                          isAvailable ? 'border-emerald-500 bg-emerald-500/20' : 'border-red-500 bg-red-500/20'
                        }`}>
                          <Power className={`w-5 h-5 ${isAvailable ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}`} />
                        </div>
                        <div className="text-left">
                          <div className="text-lg font-black text-gray-800 dark:text-white">PORT {port.id}</div>
                          <div className="text-xs text-gray-600 dark:text-gray-400">{port.voltage}V / {port.current}A</div>
                        </div>
                      </div>
                      <div className={`inline-flex items-center gap-1 px-3 py-1 rounded-full border-2 ${
                        isAvailable
                          ? 'bg-emerald-500/20 border-emerald-500 text-emerald-700 dark:text-emerald-400'
                          : 'bg-red-500/20 border-red-500 text-red-700 dark:text-red-400'
}`}>
{isAvailable ? (
<><CheckCircle className="w-4 h-4" /><span className="font-bold text-xs">AVAILABLE</span></>
) : (
<><XCircle className="w-4 h-4" /><span className="font-bold text-xs">IN USE</span></>
)}
</div>
</div>
</button>
);
})}
</div>
<div className="mt-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
<div className="flex items-start gap-2">
<Zap className="w-4 h-4 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-1" />
<div>
<h3 className="text-xs font-bold text-blue-700 dark:text-blue-400 mb-1">Quick Guide</h3>
<ul className="space-y-0.5 text-xs text-gray-700 dark:text-gray-300">
<li>• Tap any available (green) port</li>
<li>• Connect your device with your cable</li>
<li>• Charging begins immediately</li>
</ul>
</div>
</div>
</div>
</div>
)}
</div>{/* Right: Widgets */}
  <div className="flex flex-col gap-2 flex-shrink-0 w-full lg:w-[360px] xl:w-[420px] 2xl:w-[480px]">
    <div className="flex flex-col gap-2 h-full">
      <div className="h-24 sm:h-28 md:h-32 lg:h-32 xl:h-40 2xl:h-44 flex-shrink-0">
        <LiveOutputWidget theme={theme} />
      </div>
      <div className="flex-1 min-h-[180px] sm:min-h-[200px] md:min-h-[220px] lg:min-h-0">
        <FootTrafficWidget theme={theme} mode="compact" />
      </div>
      <div className="flex-1 min-h-[180px] sm:min-h-[200px] md:min-h-[220px] lg:min-h-0">
        <PortStatusWidget ports={ports} theme={theme} />
      </div>
    </div>
  </div>

  <style jsx>{`
    @keyframes fade-in {
      from {
        opacity: 0;
        transform: scale(0.95);
      }
      to {
        opacity: 1;
        transform: scale(1);
      }
    }
    .animate-fade-in {
      animation: fade-in 0.5s ease-out;
    }
  `}</style>
</div>
);
}