import React, { useState } from 'react';
import { ArrowLeft, Lock, Sliders, Eye, EyeOff, AlertCircle, Activity, Power, Sun, Moon } from 'lucide-react';

export default function Settings({ theme, onThemeChange, autoThemeEnabled, onAutoThemeChange, onBack, isMobile }) {
  const [showDevOptions, setShowDevOptions] = useState(false);
  const [devPassword, setDevPassword] = useState('');
  const [isDevUnlocked, setIsDevUnlocked] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [brightness, setBrightness] = useState(100);

  const handleDevLogin = () => {
    const correctPassword = 'admin123';
    
    if (devPassword === correctPassword) {
      setIsDevUnlocked(true);
      setPasswordError('');
      setDevPassword('');
    } else {
      setPasswordError('Incorrect password');
    }
  };

  return (
    <div className="h-full flex flex-col overflow-hidden bg-gray-50 dark:bg-gray-900">
      {/* Back to Home Button - Always visible on desktop, hidden on mobile */}
      {!isMobile && onBack && (
        <div className="shrink-0 p-2 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
          <div className="flex items-center">
            <button onClick={onBack} className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg border border-gray-200 dark:border-gray-600 transition-all">
              <ArrowLeft className="w-3 h-3 text-gray-600 dark:text-gray-300" />
              <span className="text-xs font-bold text-gray-800 dark:text-white">Back to Home</span>
            </button>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-auto p-4">
        <div className="max-w-4xl mx-auto space-y-4 pb-20 md:pb-4">
          
          {/* Display Settings */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-lg">
            <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">Display Settings</h2>
            
            <div className="space-y-4">
              {/* Theme Toggle */}
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-base font-medium text-gray-800 dark:text-white">Theme</label>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Choose your preferred color scheme</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onThemeChange('light')}
                    className={`px-4 py-2 rounded-lg border-2 transition-all flex items-center gap-2 ${
                      theme === 'light'
                        ? 'bg-yellow-50 border-blue-500 text-blue-600'
                        : 'bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <Sun className="w-5 h-5" />
                    <span className="text-sm font-medium">Light</span>
                  </button>
                  <button
                    onClick={() => onThemeChange('dark')}
                    className={`px-4 py-2 rounded-lg border-2 transition-all flex items-center gap-2 ${
                      theme === 'dark'
                        ? 'bg-gray-700 border-yellow-400 text-yellow-400'
                        : 'bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <Moon className="w-5 h-5" />
                    <span className="text-sm font-medium">Dark</span>
                  </button>
                </div>
              </div>

              <div className="border-t border-gray-200 dark:border-gray-700"></div>

              {/* Auto Theme */}
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-base font-medium text-gray-800 dark:text-white">Auto Theme</label>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Automatically switch between light (5 AM - 6 PM) and dark mode</p>
                </div>
                <button
                  onClick={onAutoThemeChange}
                  className={`relative w-14 h-8 rounded-full transition-colors ${
                    autoThemeEnabled ? 'bg-cyan-500' : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                >
                  <div className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform ${
                    autoThemeEnabled ? 'translate-x-6' : 'translate-x-0'
                  }`}></div>
                </button>
              </div>

              <div className="border-t border-gray-200 dark:border-gray-700"></div>

              {/* Brightness */}
              <div>
                <label className="text-base font-medium text-gray-800 dark:text-white block mb-2">
                  Brightness: {brightness}%
                </label>
                <input
                  type="range"
                  min="50"
                  max="100"
                  value={brightness}
                  onChange={(e) => setBrightness(Number(e.target.value))}
                  className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Developer Options */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-lg">
            {!isDevUnlocked ? (
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 bg-orange-100 dark:bg-orange-900/20 rounded-lg">
                    <Lock className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-800 dark:text-white">Developer Options</h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Restricted to developers only</p>
                  </div>
                </div>

                {!showDevOptions ? (
                  <button
                    onClick={() => setShowDevOptions(true)}
                    className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-bold py-3 px-6 rounded-lg transition-all"
                  >
                    Unlock Developer Options
                  </button>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Enter Developer Password
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={devPassword}
                          onChange={(e) => {
                            setDevPassword(e.target.value);
                            setPasswordError('');
                          }}
                          className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-800 dark:text-white focus:outline-none focus:border-cyan-500 pr-12"
                          placeholder="Enter password"
                          onKeyPress={(e) => e.key === 'Enter' && handleDevLogin()}
                        />
                        <button
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-400"
                        >
                          {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                      {passwordError && (
                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">{passwordError}</p>
                      )}
                    </div>

                    <div className="flex gap-3">
                      <button
                        onClick={handleDevLogin}
                        className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-all"
                      >
                        Unlock
                      </button>
                      <button
                        onClick={() => {
                          setShowDevOptions(false);
                          setDevPassword('');
                          setPasswordError('');
                        }}
                        className="flex-1 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-800 dark:text-white font-bold py-3 px-6 rounded-lg border border-gray-300 dark:border-gray-600 transition-all"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-emerald-100 dark:bg-emerald-900/20 rounded-lg">
                      <Sliders className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-gray-800 dark:text-white">Developer Options</h2>
                      <p className="text-sm text-emerald-600 dark:text-emerald-400">Unlocked</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setIsDevUnlocked(false)}
                    className="px-4 py-2 bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400 font-bold rounded-lg hover:bg-red-200 dark:hover:bg-red-900/30 transition-all"
                  >
                    Lock
                  </button>
                </div>

                <div className="space-y-4">
                  {/* System Diagnostics */}
                  <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                    <h3 className="text-base font-bold text-gray-800 dark:text-white mb-3 flex items-center gap-2">
                      <Activity className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
                      System Diagnostics
                    </h3>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-gray-600 dark:text-gray-400">System Status</p>
                        <p className="font-bold text-emerald-600 dark:text-emerald-400">Online</p>
                      </div>
                      <div>
                        <p className="text-gray-600 dark:text-gray-400">Uptime</p>
                        <p className="font-bold text-gray-800 dark:text-white">24h 35m</p>
                      </div>
                      <div>
                        <p className="text-gray-600 dark:text-gray-400">Database</p>
                        <p className="font-bold text-emerald-600 dark:text-emerald-400">Connected</p>
                      </div>
                      <div>
                        <p className="text-gray-600 dark:text-gray-400">API Status</p>
                        <p className="font-bold text-emerald-600 dark:text-emerald-400">Active</p>
                      </div>
                    </div>
                  </div>

                  {/* Error Logs */}
                  <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                    <h3 className="text-base font-bold text-gray-800 dark:text-white mb-3 flex items-center gap-2">
                      <AlertCircle className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                      Recent Errors & Logs
                    </h3>
                    <div className="bg-black rounded-lg p-3 text-xs font-mono text-green-400 h-32 overflow-auto">
                      <p>[INFO] 2025-10-21 14:30:15 - System initialized successfully</p>
                      <p>[INFO] 2025-10-21 14:30:16 - Database connection established</p>
                      <p>[INFO] 2025-10-21 14:30:17 - All ports operational</p>
                      <p>[INFO] 2025-10-21 14:30:18 - ML model loaded</p>
                      <p>[INFO] 2025-10-21 14:30:19 - WebSocket server started</p>
                    </div>
                  </div>

                  {/* Hardware Status */}
                  <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                    <h3 className="text-base font-bold text-gray-800 dark:text-white mb-3 flex items-center gap-2">
                      <Power className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                      Hardware Status (Raspberry Pi)
                    </h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600 dark:text-gray-400">Raspberry Pi Status</span>
                        <span className="px-2 py-1 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded font-bold">Active</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600 dark:text-gray-400">Piezoelectric Sensors</span>
                        <span className="px-2 py-1 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded font-bold">3/3 Online</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600 dark:text-gray-400">ML Model</span>
                        <span className="px-2 py-1 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded font-bold">Running</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600 dark:text-gray-400">CPU Temperature</span>
                        <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded font-bold">45°C</span>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="grid grid-cols-2 gap-3">
                    <button className="bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 font-bold py-3 px-4 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-900/30 transition-all">
                      Export Logs
                    </button>
                    <button className="bg-orange-100 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400 font-bold py-3 px-4 rounded-lg hover:bg-orange-200 dark:hover:bg-orange-900/30 transition-all">
                      Clear Cache
                    </button>
                    <button className="bg-purple-100 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400 font-bold py-3 px-4 rounded-lg hover:bg-purple-200 dark:hover:bg-purple-900/30 transition-all">
                      Test Sensors
                    </button>
                    <button className="bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-400 font-bold py-3 px-4 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/30 transition-all">
                      Restart System
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* About System */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-lg">
            <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">System Information</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Version:</span>
                <span className="font-bold text-gray-800 dark:text-white">1.0.0</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Build:</span>
                <span className="font-mono text-gray-800 dark:text-white">2025.10.21</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Platform:</span>
                <span className="font-bold text-gray-800 dark:text-white">Raspberry Pi 4</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Frontend:</span>
                <span className="font-bold text-gray-800 dark:text-white">React + Tailwind CSS</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Backend:</span>
                <span className="font-bold text-gray-800 dark:text-white">PHP + MySQL</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}