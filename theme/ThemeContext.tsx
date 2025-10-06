import React, { createContext, useContext, useState } from 'react';

const ThemeContext = createContext<any>(null);
export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider = ({ children }: any) => {
  const [isDark, setIsDark] = useState(false);
  const toggleTheme = () => setIsDark((prev) => !prev);

  const colors = isDark
    ? {
        background: '#1c1c1e',
        card: '#2c2c2e',
        text: '#f2f2f2',
        accent: '#4cd964',
      }
    : {
        background: '#f2f2f2',
        card: '#ffffff',
        text: '#333333',
        accent: '#007AFF',
      };

  return (
    <ThemeContext.Provider value={{ colors, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};