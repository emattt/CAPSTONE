// contexts/ThemeContext.jsx
import React, { createContext, useState, useEffect } from 'react';

export const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    // Initialize from localStorage or default to light
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme');
      return saved || 'light';
    }
    return 'light';
  });
  
  const [autoThemeEnabled, setAutoThemeEnabled] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('autoTheme') === 'true';
    }
    return false;
  });

  // Apply theme to document immediately
  useEffect(() => {
    const root = document.documentElement;
    
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    
    // Save to localStorage
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Auto theme based on time (5 AM - 6 PM = light, otherwise dark)
  useEffect(() => {
    if (!autoThemeEnabled) return;

    const updateThemeByTime = () => {
      const hour = new Date().getHours();
      const newTheme = (hour >= 5 && hour < 18) ? 'light' : 'dark';
      setTheme(newTheme);
    };

    updateThemeByTime();
    const interval = setInterval(updateThemeByTime, 60000);

    return () => clearInterval(interval);
  }, [autoThemeEnabled]);

  // Save autoTheme setting
  useEffect(() => {
    localStorage.setItem('autoTheme', String(autoThemeEnabled));
  }, [autoThemeEnabled]);

  const toggleTheme = () => {
    if (autoThemeEnabled) {
      setAutoThemeEnabled(false);
    }
    setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
  };

  const setThemeMode = (mode) => {
    if (autoThemeEnabled) {
      setAutoThemeEnabled(false);
    }
    setTheme(mode);
  };

  const toggleAutoTheme = () => {
    setAutoThemeEnabled(prev => !prev);
  };

  return (
    <ThemeContext.Provider value={{ 
      theme, 
      toggleTheme, 
      setTheme: setThemeMode,
      autoThemeEnabled,
      toggleAutoTheme 
    }}>
      {children}
    </ThemeContext.Provider>
  );
}