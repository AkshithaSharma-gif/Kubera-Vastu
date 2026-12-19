import React, { useState } from 'react';
import { Calculator, RotateCcw, AlertCircle, Sparkles } from 'lucide-react';

export const NAKSHATRA_LIST = [
  { id: 1, name: '1 — Ashwini' },
  { id: 2, name: '2 — Bharani' },
  { id: 3, name: '3 — Krittika' },
  { id: 4, name: '4 — Rohini' },
  { id: 5, name: '5 — Mrigashira' },
  { id: 6, name: '6 — Ardra' },
  { id: 7, name: '7 — Punarvasu' },
  { id: 8, name: '8 — Pushya' },
  { id: 9, name: '9 — Ashlesha' },
  { id: 10, name: '10 — Magha' },
  { id: 11, name: '11 — Purva Phalguni' },
  { id: 12, name: '12 — Uttara Phalguni' },
  { id: 13, name: '13 — Hasta' },
  { id: 14, name: '14 — Chitra' },
  { id: 15, name: '15 — Swati' },
  { id: 16, name: '16 — Vishakha' },
  { id: 17, name: '17 — Anuradha' },
  { id: 18, name: '18 — Jyeshtha' },
  { id: 19, name: '19 — Mula' },
  { id: 20, name: '20 — Purva Ashadha' },
  { id: 21, name: '21 — Uttara Ashadha' },
  { id: 22, name: '22 — Shravana' },
  { id: 23, name: '23 — Dhanishtha' },
  { id: 24, name: '24 — Shatabhisha' },
  { id: 25, name: '25 — Purva Bhadrapada' },
  { id: 26, name: '26 — Uttara Bhadrapada' },
  { id: 27, name: '27 — Revati' },
];

export const InputForm = ({
  onCalculate,
  onReset,
  isLoading,
  values = null,
  onValuesChange = null,
}) => {
  const [localLengthStr, setLocalLengthStr] = useState('');
  const [localBreadthStr, setLocalBreadthStr] = useState('');
  const [localHeightStr, setLocalHeightStr] = useState('');
  const [localNakshatraId, setLocalNakshatraId] = useState(1);
  const [errors, setErrors] = useState({});

  const lengthStr = values ? values.lengthStr : localLengthStr;
  const breadthStr = values ? values.breadthStr : localBreadthStr;
  const heightStr = values ? values.heightStr : localHeightStr;
  const nakshatraId = values ? values.nakshatraId : localNakshatraId;

  const updateField = (key, val) => {
    if (values && onValuesChange) {
      onValuesChange({ ...values, [key]: val });
    } else {
      if (key === 'lengthStr') setLocalLengthStr(val);
      if (key === 'breadthStr') setLocalBreadthStr(val);
      if (key === 'heightStr') setLocalHeightStr(val);
      if (key === 'nakshatraId') setLocalNakshatraId(val);
    }
  };

  const setLengthStr = (v) => updateField('lengthStr', v);
  const setBreadthStr = (v) => updateField('breadthStr', v);
  const setHeightStr = (v) => updateField('heightStr', v);
  const setNakshatraId = (v) => updateField('nakshatraId', v);

  const validateField = (name, value) => {
    if (!value || value.trim() === '') {
      return `${name} is required.`;
    }
    const num = Number(value);
    if (isNaN(num)) {
      return `${name} must be a valid numeric value.`;
    }
    if (!isFinite(num)) {
      return `${name} cannot be infinite.`;
    }
    if (num <= 0) {
      return `${name} must be greater than zero (> 0).`;
    }
    return undefined;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const lengthErr = validateField('Length', lengthStr);
    const breadthErr = validateField('Breadth', breadthStr);
    const heightErr = validateField('Height', heightStr);

    if (lengthErr || breadthErr || heightErr) {
      setErrors({
        length: lengthErr,
        breadth: breadthErr,
        height: heightErr,
      });
      return;
    }

    setErrors({});
    onCalculate({
      length: Number(lengthStr),
      breadth: Number(breadthStr),
      height: Number(heightStr),
      nakshatra: nakshatraId,
    });
  };

  const handleReset = () => {
    if (values && onValuesChange) {
      onValuesChange({
        lengthStr: '',
        breadthStr: '',
        heightStr: '',
        nakshatraId: 1,
      });
    } else {
      setLocalLengthStr('');
      setLocalBreadthStr('');
      setLocalHeightStr('');
      setLocalNakshatraId(1);
    }
    setErrors({});
    onReset();
  };

  const handleQuickFill = (l, b, h, n = 1) => {
    if (values && onValuesChange) {
      onValuesChange({
        lengthStr: String(l),
        breadthStr: String(b),
        heightStr: String(h),
        nakshatraId: n,
      });
    } else {
      setLocalLengthStr(String(l));
      setLocalBreadthStr(String(b));
      setLocalHeightStr(String(h));
      setLocalNakshatraId(n);
    }
    setErrors({});
  };

  return (
    <div className="no-print w-full max-w-4xl mx-auto px-4 mb-8">
      <div className="glass-panel rounded-2xl p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 mb-6 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 dark:bg-amber-400 inline-block"></span>
              <span>DIMENSION &amp; NAKSHATRA INPUTS</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
              Enter primary structure dimensions and select your Nakshatra for Tarabalam
            </p>
          </div>

          <button
            type="button"
            onClick={() => handleQuickFill(22, 60, 36, 1)}
            className="mt-3 sm:mt-0 text-xs px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/30 font-medium transition-colors"
          >
            Load Sample (22 × 60 × 36 | Ashwini)
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5 mb-8">
            {/* Length Input */}
            <div className="space-y-2">
              <label htmlFor="length-input" className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                Length <span className="text-amber-600 dark:text-amber-400">*</span>
              </label>
              <div className="relative">
                <input
                  id="length-input"
                  type="number"
                  step="any"
                  min="0.000001"
                  placeholder="e.g. 22"
                  value={lengthStr}
                  onChange={(e) => {
                    setLengthStr(e.target.value);
                    if (errors.length) setErrors({ ...errors, length: undefined });
                  }}
                  className={`w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900/90 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 font-mono text-base border focus:outline-none focus:ring-2 transition-all ${
                    errors.length
                      ? 'border-red-500 focus:ring-red-500/40 bg-red-50 dark:bg-red-950/10'
                      : 'border-slate-300 dark:border-slate-700 focus:border-amber-500 dark:focus:border-amber-400 focus:ring-amber-500/20 dark:focus:ring-amber-400/20'
                  }`}
                  aria-invalid={!!errors.length}
                />
              </div>
              {errors.length && (
                <p className="text-xs text-red-600 dark:text-red-400 flex items-center space-x-1 mt-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.length}</span>
                </p>
              )}
            </div>

            {/* Breadth Input */}
            <div className="space-y-2">
              <label htmlFor="breadth-input" className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                Breadth <span className="text-amber-600 dark:text-amber-400">*</span>
              </label>
              <div className="relative">
                <input
                  id="breadth-input"
                  type="number"
                  step="any"
                  min="0.000001"
                  placeholder="e.g. 60"
                  value={breadthStr}
                  onChange={(e) => {
                    setBreadthStr(e.target.value);
                    if (errors.breadth) setErrors({ ...errors, breadth: undefined });
                  }}
                  className={`w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900/90 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 font-mono text-base border focus:outline-none focus:ring-2 transition-all ${
                    errors.breadth
                      ? 'border-red-500 focus:ring-red-500/40 bg-red-50 dark:bg-red-950/10'
                      : 'border-slate-300 dark:border-slate-700 focus:border-amber-500 dark:focus:border-amber-400 focus:ring-amber-500/20 dark:focus:ring-amber-400/20'
                  }`}
                  aria-invalid={!!errors.breadth}
                />
              </div>
              {errors.breadth && (
                <p className="text-xs text-red-600 dark:text-red-400 flex items-center space-x-1 mt-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.breadth}</span>
                </p>
              )}
            </div>

            {/* Height Input */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="height-input" className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Height <span className="text-amber-600 dark:text-amber-400">*</span>
                </label>
                <span className="text-[10px] text-slate-500 font-normal">
                  (Unused in V1)
                </span>
              </div>
              <div className="relative">
                <input
                  id="height-input"
                  type="number"
                  step="any"
                  min="0.000001"
                  placeholder="e.g. 36"
                  value={heightStr}
                  onChange={(e) => {
                    setHeightStr(e.target.value);
                    if (errors.height) setErrors({ ...errors, height: undefined });
                  }}
                  className={`w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900/90 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 font-mono text-base border focus:outline-none focus:ring-2 transition-all ${
                    errors.height
                      ? 'border-red-500 focus:ring-red-500/40 bg-red-50 dark:bg-red-950/10'
                      : 'border-slate-300 dark:border-slate-700 focus:border-amber-500 dark:focus:border-amber-400 focus:ring-amber-500/20 dark:focus:ring-amber-400/20'
                  }`}
                  aria-invalid={!!errors.height}
                />
              </div>
              {errors.height && (
                <p className="text-xs text-red-600 dark:text-red-400 flex items-center space-x-1 mt-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.height}</span>
                </p>
              )}
            </div>

            {/* Nakshatra Input */}
            <div className="space-y-2">
              <label htmlFor="nakshatra-select" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>User Nakshatra</span>
                <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              </label>
              <div className="relative">
                <select
                  id="nakshatra-select"
                  value={nakshatraId}
                  onChange={(e) => setNakshatraId(Number(e.target.value))}
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900/90 text-slate-900 dark:text-slate-100 font-medium text-sm border border-slate-300 dark:border-slate-700 focus:border-amber-500 dark:focus:border-amber-400 focus:ring-amber-500/20 dark:focus:ring-amber-400/20 focus:outline-none focus:ring-2 transition-all appearance-none cursor-pointer"
                >
                  {NAKSHATRA_LIST.map((n) => (
                    <option key={n.id} value={n.id} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 py-1">
                      {n.name}
                    </option>
                  ))}
                </select>
                <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500 dark:text-slate-400">
                  ▼
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center gap-4 pt-2">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full sm:flex-1 py-3.5 px-6 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-bold tracking-wider text-sm uppercase shadow-lg shadow-amber-500/20 hover:shadow-amber-500/30 active:scale-[0.99] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></div>
                  <span>CALCULATING...</span>
                </>
              ) : (
                <>
                  <Calculator className="w-5 h-5" />
                  <span>CALCULATE</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleReset}
              disabled={isLoading}
              className="w-full sm:w-auto py-3.5 px-6 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 font-semibold text-sm transition-all border border-slate-300 dark:border-slate-700 flex items-center justify-center space-x-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
