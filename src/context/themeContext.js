// src/context/themeContext.js
// The "box" that holds the theme. ThemeProvider fills it, useTheme() reads it.
import { createContext, useContext } from 'react';

export const ThemeContext = createContext(null);
export const useTheme = () => useContext(ThemeContext);
