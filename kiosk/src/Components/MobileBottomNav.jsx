import React from 'react';
import { History, User, BarChart3 } from 'lucide-react';

export default function MobileBottomNav({ currentPage, setCurrentPage }) {
  const navItems = [
    { id: 'dashboard', icon: BarChart3, label: 'Dashboard' },
    { id: 'history', icon: History, label: 'History' },
    { id: 'about', icon: User, label: 'About' },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 shadow-lg" style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}>
      <div className="px-2 sm:px-4 py-1.5">
        <div className="flex justify-around items-center max-w-md mx-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => setCurrentPage(item.id)}
                className="flex flex-col items-center gap-0.5 py-1 px-2 rounded-xl transition-all flex-1 max-w-[120px]"
              >
                {/* Icon container */}
                <div className={`p-2 rounded-lg transition-all ${
                  isActive 
                    ? 'bg-gradient-to-br from-cyan-500 to-blue-600 shadow-lg' 
                    : 'bg-gray-100 dark:bg-gray-700'
                }`}>
                  <Icon className={`w-6 h-6 ${
                    isActive ? 'text-white' : 'text-gray-600 dark:text-gray-300'
                  }`} />
                </div>
                
                {/* Label */}
                <span className={`text-xs font-medium ${
                  isActive 
                    ? 'text-cyan-600 dark:text-cyan-400 font-bold' 
                    : 'text-gray-500 dark:text-gray-400'
                }`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}