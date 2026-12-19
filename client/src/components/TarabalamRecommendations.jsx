import React from 'react';
import {
  Sparkles,
  CheckCircle2,
  XCircle,
  SlidersHorizontal,
  Compass
} from 'lucide-react';

export const TarabalamRecommendations = ({
  tarabalam,
  recommendations = [],
}) => {
  if (!tarabalam) return null;

  return (
    <div className="w-full max-w-4xl mx-auto px-4 mb-8">
      {/* Section Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 dark:bg-amber-400 inline-block"></span>
            <span>NAKSHATRA TARABALAM &amp; RECOMMENDATIONS</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Tarabalam compatibility and optimal dimensions within user limits (0.1 step)
          </p>
        </div>
      </div>

      {/* Current Tarabalam Compatibility Card */}
      <div className="print-avoid-break glass-panel-gold rounded-2xl p-6 mb-6 shadow-xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-center">
          {/* User Input Nakshatra */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-1">
              User Input Nakshatra
            </span>
            <div className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2 font-mono">
              <Compass className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>{tarabalam.input_nakshatra} — {tarabalam.input_nakshatra_name}</span>
            </div>
          </div>

          {/* Current Target Nakshatram */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-1">
              Current Calculated Nakshatram
            </span>
            <div className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2 font-mono">
              <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>{tarabalam.target_nakshatra} — {tarabalam.target_nakshatra_name}</span>
            </div>
          </div>

          {/* Tarabalam Compatibility Status */}
          <div className={`p-4 rounded-xl border ${
            tarabalam.suitable
              ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-500/40 text-emerald-800 dark:text-emerald-300'
              : 'bg-amber-50 dark:bg-amber-950/30 border-amber-300 dark:border-amber-500/40 text-amber-900 dark:text-amber-300'
          }`}>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 block mb-1">
              Current Tarabalam Status
            </span>
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="text-base font-bold font-mono">
                  Tara {tarabalam.tara_number} — {tarabalam.tara_name}
                </span>
                <span className="text-[11px] block text-slate-600 dark:text-slate-400">
                  (Tara Count: {tarabalam.tara_count})
                </span>
              </div>
              <span className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-bold shrink-0 ${
                tarabalam.suitable
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30'
                  : 'bg-red-500/15 text-red-700 dark:text-red-400 border border-red-500/30'
              }`}>
                {tarabalam.suitable ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>SUITABLE</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-3.5 h-3.5" />
                    <span>NOT SUITABLE</span>
                  </>
                )}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Recommended Dimensions Table */}
      <div className="print-avoid-break glass-panel rounded-2xl overflow-hidden shadow-xl">
        <div className="px-6 py-4 bg-slate-50/90 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <SlidersHorizontal className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <h3 className="text-sm sm:text-base font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
              RECOMMENDED DIMENSIONS (TOP {recommendations.length})
            </h3>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Ranked by Largest Area ≤ User Limits
          </span>
        </div>

        {recommendations.length === 0 ? (
          <div className="p-8 text-center text-slate-500 dark:text-slate-400 text-sm">
            No suitable dimensions found in the immediate search window.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold bg-slate-100/80 dark:bg-slate-950/50">
                  <th className="py-3.5 pl-4">#</th>
                  <th className="py-3.5 px-3">Length</th>
                  <th className="py-3.5 px-3">Breadth</th>
                  <th className="py-3.5 px-3">Area</th>
                  <th className="py-3.5 px-3">Target Nakshatram</th>
                  <th className="py-3.5 px-3">Tarabalam</th>
                  <th className="py-3.5 px-3">Aaya</th>
                  <th className="py-3.5 px-3">Dhanam</th>
                  <th className="py-3.5 px-3">Runam</th>
                  <th className="py-3.5 pr-4 text-right">Suitability</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/60 font-mono">
                {recommendations.map((rec, idx) => (
                  <tr
                    key={idx}
                    className="hover:bg-amber-50/50 dark:hover:bg-slate-900/60 transition-colors"
                  >
                    <td className="py-3 pl-4 text-slate-500 font-sans font-medium">
                      {idx + 1}
                    </td>
                    <td className="py-3 px-3 font-bold text-slate-900 dark:text-slate-100">
                      {rec.length}
                    </td>
                    <td className="py-3 px-3 font-bold text-slate-900 dark:text-slate-100">
                      {rec.breadth}
                    </td>
                    <td className="py-3 px-3 text-amber-700 dark:text-amber-400 font-semibold">
                      {rec.area}
                    </td>
                    <td className="py-3 px-3 text-slate-700 dark:text-slate-200">
                      {rec.nakshatram} — {rec.nakshatra_name}
                    </td>
                    <td className="py-3 px-3 text-emerald-700 dark:text-emerald-400 font-medium">
                      Tara {rec.tara_number} — {rec.tara_name}
                    </td>
                    <td className="py-3 px-3 text-slate-700 dark:text-slate-300 font-medium">
                      {rec.aaya}
                    </td>
                    <td className="py-3 px-3 text-slate-700 dark:text-slate-300 font-medium">
                      {rec.dhanam}
                    </td>
                    <td className="py-3 px-3 text-slate-700 dark:text-slate-300 font-medium">
                      {rec.runam}
                    </td>
                    <td className="py-3 pr-4 text-right">
                      <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Suitable</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
