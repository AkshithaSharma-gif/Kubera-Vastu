import React, { useState } from 'react';
import { ChevronDown, ChevronUp, FileCode, CheckCircle2 } from 'lucide-react';

export const CalculationDetails = ({ details }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="print-avoid-break w-full max-w-4xl mx-auto px-4 mb-10">
      <div className="glass-panel rounded-2xl overflow-hidden shadow-lg">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="w-full px-6 py-4 flex items-center justify-between bg-slate-50/90 dark:bg-slate-900/60 hover:bg-slate-100/90 dark:hover:bg-slate-900/90 transition-colors text-left"
        >
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
              <FileCode className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-800 dark:text-slate-200">
                Calculation Details &amp; Audit Trail
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Inspect raw mathematical results, formulas, and normalization steps
              </p>
            </div>
          </div>

          <div className="no-print flex items-center space-x-2 text-xs font-semibold text-amber-700 dark:text-amber-400">
            <span>{isOpen ? 'Hide Details' : 'Show Details'}</span>
            {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </button>

        {isOpen && (
          <div className="p-6 border-t border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-950/40">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">
                    <th className="pb-3 pl-2">Metric</th>
                    <th className="pb-3 px-3">Formula</th>
                    <th className="pb-3 px-3">Input Value</th>
                    <th className="pb-3 px-3">Raw Result</th>
                    <th className="pb-3 px-3">Final Result</th>
                    <th className="pb-3 pr-2">Applied Rule / Info</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/60 font-mono">
                  {details.map((item, idx) => (
                    <tr key={idx} className="hover:bg-amber-50/40 dark:hover:bg-slate-900/40 transition-colors">
                      <td className="py-3 pl-2 font-sans font-semibold text-slate-800 dark:text-slate-200">
                        {item.name}
                      </td>
                      <td className="py-3 px-3 text-amber-700 dark:text-amber-400/90">
                        {item.formula}
                      </td>
                      <td className="py-3 px-3 text-slate-700 dark:text-slate-300">
                        {item.input_value}
                      </td>
                      <td className="py-3 px-3 text-slate-500 dark:text-slate-400">
                        {item.raw_result}
                      </td>
                      <td className="py-3 px-3 font-bold text-emerald-700 dark:text-emerald-400 flex items-center space-x-1">
                        <CheckCircle2 className="w-3.5 h-3.5 inline text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span>{item.final_result}</span>
                      </td>
                      <td className="py-3 pr-2 font-sans text-xs text-slate-600 dark:text-slate-400">
                        {item.extra_info || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
