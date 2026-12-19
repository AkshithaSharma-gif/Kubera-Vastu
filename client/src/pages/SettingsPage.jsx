import React from 'react';
import { Sun, Moon, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useCalculation } from '../context/CalculationContext';

export const SettingsPage = () => {
  const { theme, setTheme } = useTheme();
  const { sidebarCollapsed, setSidebarCollapsed } = useCalculation();

  const updateSidebarPref = (collapsed) => {
    setSidebarCollapsed(collapsed);
    try {
      localStorage.setItem('kubera_sidebar_collapsed', String(collapsed));
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
      <div className="glass-panel rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
        <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Application Preferences
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
            Customize appearance and navigation workspace behavior (saved in your browser)
          </p>
        </div>

        {/* Theme Preference */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-slate-50/80 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Color Theme
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Choose between Dark Mode and Light Mode across all sections
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                theme === 'light'
                  ? 'bg-amber-500/20 text-amber-800 border-amber-500/50'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              <span>Light</span>
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                theme === 'dark'
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              <span>Dark</span>
            </button>
          </div>
        </div>

        {/* Sidebar Preference */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-slate-50/80 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Desktop Sidebar Mode
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Expand full labels or collapse to a compact icon rail on desktop screens
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => updateSidebarPref(false)}
              className={`inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                !sidebarCollapsed
                  ? 'bg-amber-500/20 text-amber-800 dark:text-amber-300 border-amber-500/50'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
              }`}
            >
              <PanelLeftOpen className="w-3.5 h-3.5" />
              <span>Expanded</span>
            </button>
            <button
              type="button"
              onClick={() => updateSidebarPref(true)}
              className={`inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                sidebarCollapsed
                  ? 'bg-amber-500/20 text-amber-800 dark:text-amber-300 border-amber-500/50'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
              }`}
            >
              <PanelLeftClose className="w-3.5 h-3.5" />
              <span>Collapsed</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
