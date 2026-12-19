import React from 'react';
import { Menu, Sun, Moon, ShieldCheck, UserCircle } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export const TopBar = ({ pageTitle, user, onOpenMobileMenu }) => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <header className="no-print sticky top-0 z-30 border-b border-amber-500/20 dark:border-slate-800/90 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md theme-transition">
      <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            id="mobile-menu-btn"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="md:hidden p-2 rounded-xl bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:border-amber-500"
          >
            <Menu className="w-5 h-5" />
          </button>

          <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 truncate">
            {pageTitle}
          </h1>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {user && (
            <div className="hidden sm:inline-flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-xs">
              {user.role === 'admin' ? (
                <ShieldCheck className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              ) : (
                <UserCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              )}
              <span className="font-semibold text-slate-800 dark:text-slate-200 max-w-[140px] truncate">
                {user.name}
              </span>
            </div>
          )}

          <button
            type="button"
            id="theme-toggle-btn"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-amber-500/30 dark:border-slate-700 hover:border-amber-500 dark:hover:border-amber-400/60 shadow-sm transition-all"
          >
            {isDark ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                <span className="hidden sm:inline">Light</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-amber-600" />
                <span className="hidden sm:inline">Dark</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
