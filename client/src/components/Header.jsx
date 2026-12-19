import React from 'react';
import { Compass, Sparkles, Sun, Moon, BookmarkCheck } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export const Header = ({ savedCount = 0, onJumpToSaved }) => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <header className="relative pt-5 pb-6 px-4">
      {/* Decorative top accent */}
      <div className="no-print absolute top-0 left-1/2 -translate-x-1/2 w-56 h-1 bg-gradient-to-r from-transparent via-amber-500 to-transparent"></div>

      {/* Top Navigation / Utility Bar */}
      <div className="no-print max-w-4xl mx-auto flex items-center justify-end gap-2.5 mb-4">
        {onJumpToSaved && (
          <button
            type="button"
            onClick={onJumpToSaved}
            className="inline-flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white/80 dark:bg-slate-900/80 text-slate-700 dark:text-slate-200 border border-amber-500/30 dark:border-slate-700 hover:border-amber-500 dark:hover:border-amber-400/60 shadow-sm transition-all"
          >
            <BookmarkCheck className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span>Saved Reports</span>
            <span className="px-1.5 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 font-mono text-[11px]">
              {savedCount}
            </span>
          </button>
        )}

        <button
          type="button"
          id="theme-toggle-btn"
          onClick={toggleTheme}
          aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
          title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="inline-flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white/80 dark:bg-slate-900/80 text-slate-700 dark:text-slate-200 border border-amber-500/30 dark:border-slate-700 hover:border-amber-500 dark:hover:border-amber-400/60 shadow-sm transition-all"
        >
          {isDark ? (
            <>
              <Sun className="w-4 h-4 text-amber-400" />
              <span>Light Mode</span>
            </>
          ) : (
            <>
              <Moon className="w-4 h-4 text-amber-600" />
              <span>Dark Mode</span>
            </>
          )}
        </button>
      </div>

      {/* Brand Identity */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center space-x-3 mb-2">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-amber-500/20 to-amber-600/5 border border-amber-500/40 text-amber-600 dark:text-amber-400 shadow-lg shadow-amber-500/10">
            <Compass className="w-8 h-8" />
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-widest font-cinzel text-transparent bg-clip-text bg-gradient-to-r from-amber-700 via-amber-500 to-amber-700 dark:from-amber-200 dark:via-amber-400 dark:to-amber-100">
            KUBERA
          </h1>
        </div>

        <div className="flex items-center justify-center space-x-2 text-slate-600 dark:text-slate-400 text-sm sm:text-base font-medium tracking-wide">
          <Sparkles className="w-4 h-4 text-amber-600/80 dark:text-amber-400/70" />
          <span className="uppercase tracking-[0.25em] text-xs sm:text-sm text-amber-700 dark:text-amber-400/90 font-semibold">
            Vastu Calculator &amp; Tarabalam Engine
          </span>
          <Sparkles className="w-4 h-4 text-amber-600/80 dark:text-amber-400/70" />
        </div>
      </div>
    </header>
  );
};
