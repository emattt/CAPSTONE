import React, { useState, useEffect } from 'react';
import Header from './Components/Header';
import MobileBottomNav from './Components/MobileBottomNav';
import KioskHome from './Pages/KioskHome';
import Dashboard from './Pages/Dashboard';
import History from './Pages/History';
import About from './Pages/About';
import Settings from './Pages/Settings';
import './App.css';

export default function App() {
  const [theme, setTheme] = useState('light');
  const [autoThemeEnabled, setAutoThemeEnabled] = useState(false);
  const [currentPage, setCurrentPage] = useState('home');
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);
  const [showPortSelectionModal, setShowPortSelectionModal] = useState(false);

  // Port states
  const [ports, setPorts] = useState([
    { id: 1, status: 'Available', voltage: 5.0, current: 2.1, energyOutput: 0, timeSpent: 0 },
    { id: 2, status: 'Available', voltage: 5.0, current: 2.1, energyOutput: 0, timeSpent: 0 },
    { id: 3, status: 'Available', voltage: 5.0, current: 2.1, energyOutput: 0, timeSpent: 0 },
  ]);

  // Auto-redirect mobile/tablet to dashboard
  useEffect(() => {
    if (isMobile && currentPage === 'home') {
      setCurrentPage('dashboard');
    }
  }, [isMobile]);

  // Responsive handler
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      if (mobile && currentPage === 'home') {
        setCurrentPage('dashboard');
      }
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [currentPage]);

  // Auto theme based on time
  useEffect(() => {
    if (autoThemeEnabled) {
      const hour = new Date().getHours();
      setTheme(hour >= 5 && hour < 18 ? 'light' : 'dark');
      
      const interval = setInterval(() => {
        const currentHour = new Date().getHours();
        setTheme(currentHour >= 5 && currentHour < 18 ? 'light' : 'dark');
      }, 60000);
      
      return () => clearInterval(interval);
    }
  }, [autoThemeEnabled]);

  // Apply theme to document
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const handleAutoThemeChange = () => {
    setAutoThemeEnabled(prev => !prev);
  };

  const handleStartCharging = () => {
    setShowPortSelectionModal(true);
  };

  const handlePortSelect = (portId) => {
    setPorts(prev => prev.map(port => 
      port.id === portId ? { ...port, status: 'Charging' } : port
    ));
  };

  const handleClosePortSelection = () => {
    setShowPortSelectionModal(false);
  };

  const handleNavigate = (page) => {
    setCurrentPage(page);
  };

  // Function to redirect from History page to Dashboard
  const handleNavigateToDashboard = () => {
    setCurrentPage('dashboard');
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return (
          <KioskHome
            onStartCharging={handleStartCharging}
            onNavigate={handleNavigate}
            ports={ports}
            isMobile={isMobile}
            showPortSelectionModal={showPortSelectionModal}
            onClosePortSelection={handleClosePortSelection}
            onPortSelect={handlePortSelect}
            theme={theme}
          />
        );
      case 'dashboard':
        return (
          <Dashboard
            ports={ports}
            onBack={isMobile ? null : () => setCurrentPage('home')}
            isMobile={isMobile}
            theme={theme}
          />
        );
      case 'history':
        return (
          <History
            isInDashboard={false}
            onNavigateToDashboard={handleNavigateToDashboard}
          />
        );
      case 'about':
        return (
          <About
            onBack={() => setCurrentPage(isMobile ? 'dashboard' : 'home')}
            isMobile={isMobile}
          />
        );
      case 'settings':
        return (
          <Settings
            theme={theme}
            onThemeChange={setTheme}
            autoThemeEnabled={autoThemeEnabled}
            onAutoThemeChange={handleAutoThemeChange}
            onBack={() => setCurrentPage(isMobile ? 'dashboard' : 'home')}
            isMobile={isMobile}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-gray-50 dark:bg-gray-900">
      <Header
        pageTitle={currentPage === 'home' ? '' : currentPage.charAt(0).toUpperCase() + currentPage.slice(1)}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onNavigate={handleNavigate}
        currentPage={currentPage}
      />
      
      <div className="flex-1 overflow-hidden">
        {renderPage()}
      </div>

      {isMobile && <MobileBottomNav currentPage={currentPage} setCurrentPage={setCurrentPage} />}
    </div>
  );
}