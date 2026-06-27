
import React, { createContext, useState, useContext, useEffect, useMemo } from 'react';

type Theme = 'light' | 'dark';
type FontSize = 'sm' | 'base' | 'lg';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  fontSize: FontSize;
  setFontSize: (size: FontSize) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<Theme>('light');
  const [fontSize, setFontSizeState] = useState<FontSize>('base');

  // Effect to apply theme and font size classes to the document root
  useEffect(() => {
    const root = window.document.documentElement;
    
    // Apply theme
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    // Apply font size
    root.classList.remove('text-sm', 'text-base', 'text-lg');
    const fontSizeClass = { sm: 'text-sm', base: 'text-base', lg: 'text-lg' }[fontSize];
    if (fontSizeClass) {
        root.classList.add(fontSizeClass);
    }

  }, [theme, fontSize]);

  // Effect to initialize state from localStorage or system preference on mount
  useEffect(() => {
    const storedTheme = localStorage.getItem('theme') as Theme | null;
    const storedFontSize = localStorage.getItem('fontSize') as FontSize | null;

    setThemeState(storedTheme || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
    setFontSizeState(storedFontSize || 'base');
  }, []);

  const setTheme = (newTheme: Theme) => {
    localStorage.setItem('theme', newTheme);
    setThemeState(newTheme);
  };
  
  const setFontSize = (newSize: FontSize) => {
    localStorage.setItem('fontSize', newSize);
    setFontSizeState(newSize);
  };
  
  const value = useMemo(() => ({
    theme,
    setTheme,
    fontSize,
    setFontSize
  }), [theme, fontSize]);

  return (
    <ThemeContext.Provider value={value}>
       {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
