import React from 'react';
import { Info } from 'lucide-react';

export const InfoBanner = () => {
  return (
    <div className="no-print w-full max-w-4xl mx-auto px-4 mb-6">
      <div className="flex items-start space-x-3 p-4 rounded-xl bg-white/85 dark:bg-slate-900/80 border border-amber-500/25 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs sm:text-sm shadow-sm backdrop-blur-sm">
        <Info className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-slate-900 dark:text-slate-200">
            Fixed Dimension Unit &amp; Direct Calculation
          </p>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            Enter all dimensions using the fixed unit used by this calculator.{' '}
            <strong className="text-amber-700 dark:text-amber-300/90 font-semibold">
              No unit conversion is performed.
            </strong>{' '}
            All calculations evaluate directly from the entered numerical values. Height is recorded but unused in current V1 formulas.
          </p>
        </div>
      </div>
    </div>
  );
};
