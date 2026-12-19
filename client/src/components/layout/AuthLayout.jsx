import React from 'react';
import { Compass, Sparkles, Sun, Moon } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export const AuthLayout = ({ title, subtitle, children }) => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-slate-900 dark:bg-slate-950 dark:text-slate-100 flex flex-col justify-between relative overflow-hidden theme-transition">
      {/* Background ambient lighting */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-amber-500/10 blur-[130px] rounded-full"></div>
        <div className="absolute bottom-0 -left-40 w-[500px] h-[300px] bg-emerald-500/5 blur-[120px] rounded-full"></div>
      </div>

      {/* Top Bar with Theme Toggle */}
      <div className="relative z-10 w-full max-w-5xl mx-auto px-4 pt-5 flex justify-end">
        <button
          type="button"
          id="theme-toggle-btn"
          onClick={toggleTheme}
          aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
          className="inline-flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white/80 dark:bg-slate-900/80 text-slate-700 dark:text-slate-200 border border-amber-500/30 dark:border-slate-700 hover:border-amber-500 shadow-sm transition-all"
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

      {/* Centered Auth Card */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md">
          {/* Brand Header */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center space-x-3 mb-2">
              <div className="p-2.5 rounded-xl bg-gradient-to-br from-amber-500/20 to-amber-600/5 border border-amber-500/40 text-amber-600 dark:text-amber-400 shadow-lg shadow-amber-500/10">
                <Compass className="w-7 h-7" />
              </div>
              <span className="text-3xl sm:text-4xl font-extrabold tracking-widest font-cinzel text-transparent bg-clip-text bg-gradient-to-r from-amber-700 via-amber-500 to-amber-700 dark:from-amber-200 dark:via-amber-400 dark:to-amber-100">
                KUBERA
              </span>
            </div>
            <div className="flex items-center justify-center space-x-1.5 text-xs uppercase tracking-[0.22em] text-amber-700 dark:text-amber-400/90 font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Vastu Calculator Platform</span>
            </div>
          </div>

          <div className="glass-panel-gold rounded-2xl p-6 sm:p-8 shadow-2xl">
            <div className="mb-6">
              <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                {title}
              </h1>
              {subtitle && (
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                  {subtitle}
                </p>
              )}
            </div>
            {children}
          </div>
        </div>
      </main>

      <footer className="relative z-10 py-4 text-center text-xs text-slate-500">
        <p>© 2026 KUBERA — Vastu Calculation &amp; Tarabalam Platform</p>
      </footer>
    </div>
  );
};
