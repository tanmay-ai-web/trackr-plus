import React, { createContext, useContext, useState } from 'react';
import { colors } from './theme';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  // Default to dark — the futuristic look shines best in dark mode
  const [isDark, setIsDark] = useState(true);

  const toggleTheme = () => setIsDark((prev) => !prev);

  const theme = isDark ? colors.dark : colors.light;

  return (
    <ThemeContext.Provider value={{ theme, isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
