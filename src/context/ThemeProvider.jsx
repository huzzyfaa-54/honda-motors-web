// src/context/ThemeProvider.jsx
import { useEffect, useState } from 'react';
import { ThemeContext } from './themeContext';

export const ThemeProvider = ({ children }) => {
  // Dark is the default. Only switch to light if the user chose it before.
  const [isDarkMode, setIsDarkMode] = useState(() => localStorage.getItem('honda-theme') !== 'light');

  useEffect(() => {
    // Put a class on <body> so CSS can change colors (see styles/light-theme.css)
    document.body.classList.toggle('dark-mode', isDarkMode);
    document.body.classList.toggle('light-mode', !isDarkMode);
    localStorage.setItem('honda-theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode((prev) => !prev);

  return (
    <ThemeContext.Provider value={{ isDarkMode, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
