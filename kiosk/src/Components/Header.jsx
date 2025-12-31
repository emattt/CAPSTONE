import React, { useState, useEffect } from 'react';
import { Zap, Sun, Moon, Settings, Wifi } from 'lucide-react';

export default function Header({ pageTitle = '', theme, onToggleTheme, onNavigate, currentPage }) {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleThemeClick = () => {
    if (onToggleTheme) {
      onToggleTheme();
    }
  };

  return (
    <header className="flex items-center justify-between px-4 md:px-6 py-3 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shrink-0 shadow-sm">
      {/* Left: Logo & Brand */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center shadow-md">
          <Zap className="w-6 h-6 text-white" />
        </div>
        <div className="flex flex-col">
          <h1 className="text-lg md:text-xl font-black tracking-wide leading-tight">
            <span className="text-gray-800 dark:text-white">PULSE</span>
            <span className="bg-gradient-to-r from-cyan-500 to-blue-600 bg-clip-text text-transparent">STEP</span>
            {pageTitle && <span className="text-gray-500 dark:text-gray-400 font-semibold ml-1"> {pageTitle}</span>}
          </h1>
          <p className="text-[10px] md:text-xs text-gray-600 dark:text-gray-400 font-medium leading-tight tracking-wide">
            {pageTitle ? 'ML-Driven Energy Harvesting' : 'CHARGE THE FUTURE, ONE STEP AT A TIME'}
          </p>
        </div>
      </div>

      {/* Right: Time, Actions */}
      <div className="flex items-center gap-4">
        {/* Time Display */}
        <div className="hidden md:flex flex-col items-end">
          <div className="text-sm md:text-base font-black font-mono bg-gradient-to-r from-cyan-500 to-blue-600 bg-clip-text text-transparent leading-tight">
            {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })}
          </div>
          <div className="text-[10px] md:text-xs text-gray-600 dark:text-gray-400 font-medium leading-tight">
            {currentTime.toLocaleDateString('en-US', { 
              weekday: 'short', 
              month: 'short', 
              day: 'numeric',
              year: 'numeric'
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* ONLINE Indicator */}
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-500 dark:border-emerald-600 rounded-lg">
            <Wifi className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">ONLINE</span>
          </div>

          {/* Theme Toggle Button - FIXED: Light=Sun, Dark=Moon */}
          <button
            onClick={handleThemeClick}
            className={`w-9 h-9 flex items-center justify-center rounded-lg border-2 transition-all ${
              theme === 'dark'
                ? 'bg-gray-700 border-yellow-400 hover:bg-gray-600'
                : 'bg-yellow-50 border-blue-500 hover:bg-yellow-100'
            }`}
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? (
              <Moon className="w-5 h-5 text-yellow-400" />
            ) : (
              <Sun className="w-5 h-5 text-blue-600" />
            )}
          </button>

          {/* Settings - Now shows active state in mobile too */}
          <button
            onClick={() => onNavigate && onNavigate('settings')}
            className={`w-9 h-9 flex items-center justify-center rounded-lg border-2 transition-all ${
              currentPage === 'settings' 
                ? 'bg-gradient-to-br from-cyan-500 to-blue-600 border-cyan-600 shadow-lg' 
                : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 border-gray-300 dark:border-gray-600'
            }`}
            title="Settings"
          >
            <Settings className={`w-5 h-5 ${
              currentPage === 'settings' 
                ? 'text-white' 
                : 'text-gray-700 dark:text-gray-300'
            }`} />
          </button>
        </div>
      </div>
    </header>
  );
}