
import React from 'react';
import Card from './common/Card';
import { useTheme } from '../context/ThemeContext';
import { SunIcon } from './icons/SunIcon';
import { MoonIcon } from './icons/MoonIcon';

type FontSize = 'sm' | 'base' | 'lg';

const Settings: React.FC = () => {
  const { theme, setTheme, fontSize, setFontSize } = useTheme();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-200">Settings</h2>
      
      <Card>
        <h3 className="text-lg font-semibold mb-4 text-slate-700 dark:text-slate-300">Appearance</h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">Theme</label>
            <div className="flex space-x-2 rounded-lg bg-slate-100 dark:bg-slate-700 p-1">
              <button onClick={() => setTheme('light')} className={`w-full flex justify-center items-center space-x-2 rounded-md p-2 text-sm font-medium transition-colors ${theme === 'light' ? 'bg-white text-teal-600 shadow-sm' : 'text-slate-500 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'}`}>
                <SunIcon className="w-5 h-5" />
                <span>Light</span>
              </button>
              <button onClick={() => setTheme('dark')} className={`w-full flex justify-center items-center space-x-2 rounded-md p-2 text-sm font-medium transition-colors ${theme === 'dark' ? 'bg-slate-900 text-teal-400 shadow-sm' : 'text-slate-500 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'}`}>
                <MoonIcon className="w-5 h-5" />
                <span>Dark</span>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">Font Size</label>
            <div className="flex space-x-2 rounded-lg bg-slate-100 dark:bg-slate-700 p-1">
              {(['sm', 'base', 'lg'] as FontSize[]).map(size => (
                <button
                  key={size}
                  onClick={() => setFontSize(size)}
                  className={`w-full rounded-md p-2 text-sm font-medium capitalize transition-colors ${fontSize === size ? 'bg-white text-teal-600 dark:bg-slate-900 dark:text-teal-400 shadow-sm' : 'text-slate-500 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'}`}
                >
                  {size === 'sm' ? 'Small' : size === 'base' ? 'Default' : 'Large'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default Settings;
