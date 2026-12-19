import React from 'react';
import {
  SquareActivity,
  Coins,
  CreditCard,
  CalendarDays,
  Moon,
  Sparkles,
  Compass,
  Layers,
  TrendingUp,
  Hourglass,
  AlertTriangle,
  BookmarkPlus,
  FileDown,
  Printer,
  CheckCircle2,
  Clock
} from 'lucide-react';

export const ResultsDisplay = ({
  data,
  reportMeta = null,
  onOpenSaveModal,
  onDownloadPdf,
  onPrint,
}) => {
  const { inputs, calculations, nakshatra_name, vaaram_note } = data;

  const primaryCards = [
    {
      title: 'Area',
      value: calculations.area,
      formula: '2 × (Length + Breadth) / 2.75',
      icon: SquareActivity,
      isPrimary: true,
      description: 'Perimeter-based calculation (Decimal ceiling applied)',
    },
    {
      title: 'Dhanam',
      value: calculations.dhanam,
      formula: '(Area × 8) % 12',
      icon: Coins,
      description: 'Wealth index (Zero rule applied: 0 → 1)',
    },
    {
      title: 'Runam',
      value: calculations.runam,
      formula: '(Area × 9) % 10',
      icon: CreditCard,
      description: 'Debt index (Zero rule applied: 0 → 1)',
    },
    {
      title: 'Vaaram',
      value: calculations.vaaram,
      formula: '(Area × 9) % 7',
      icon: CalendarDays,
      description: 'Weekday index (Decimal ceiling & zero rule)',
    },
    {
      title: 'Tithi',
      value: calculations.tithi,
      formula: '(Area × 6) % 30',
      icon: Moon,
      description: 'Lunar day index (Zero rule applied: 0 → 1)',
    },
  ];

  const vastuCards = [
    {
      title: 'Nakshatram',
      value: `${calculations.nakshatram} — ${nakshatra_name}`,
      formula: '(Area × 8) % 27',
      icon: Sparkles,
      isPrimary: true,
      description: 'Vedic star constellation',
    },
    {
      title: 'Yoni',
      value: calculations.yoni,
      formula: '(Area × 3) % 8',
      icon: Compass,
      description: 'Directional orientation index (Zero rule applied: 0 → 1)',
    },
    {
      title: 'Amsam',
      value: calculations.amsam,
      formula: '(Area × 4) % 9',
      icon: Layers,
      description: 'Auspicious division index (Zero rule applied: 0 → 1)',
    },
    {
      title: 'Aaya',
      value: calculations.aaya,
      formula: '(Area × 9) % 8',
      icon: TrendingUp,
      description: 'Gain / Inflow index (Zero rule applied: 0 → 1)',
    },
    {
      title: 'Age (Ayushya)',
      value: calculations.age,
      formula: '(Area × 9) / 120',
      icon: Hourglass,
      description: 'Lifespan quotient index (Fractional × 120)',
    },
  ];

  const renderCard = (card, idx) => {
    const Icon = card.icon;
    return (
      <div
        key={idx}
        className={`print-avoid-break relative overflow-hidden rounded-xl p-5 transition-all hover:translate-y-[-2px] ${
          card.isPrimary
            ? 'glass-panel-gold'
            : 'glass-panel hover:border-amber-500/40 dark:hover:border-slate-700'
        }`}
      >
        <div className="flex items-start justify-between mb-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {card.title}
          </span>
          <div className="p-2 rounded-lg bg-amber-500/10 dark:bg-slate-800/80 text-amber-600 dark:text-amber-400/90 border border-amber-500/20 dark:border-slate-700/50">
            <Icon className="w-4 h-4" />
          </div>
        </div>

        <div className="mb-2">
          <span className="text-2xl sm:text-3xl font-extrabold font-mono text-slate-900 dark:text-slate-100 tracking-tight break-words">
            {card.value}
          </span>
        </div>

        <div className="space-y-1">
          <div className="text-[11px] font-mono text-amber-700 dark:text-amber-400/85 font-medium truncate">
            {card.formula}
          </div>
          <div className="text-[11px] text-slate-600 dark:text-slate-400 leading-tight">
            {card.description}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 mb-8">
      {/* Report Banner (for Saved Reports & Print Header) */}
      {reportMeta && (
        <div className="mb-5 p-4 rounded-xl bg-amber-500/10 dark:bg-amber-950/30 border border-amber-500/35 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center space-x-2.5">
            <CheckCircle2 className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
            <div>
              <div className="text-xs uppercase tracking-wider font-semibold text-amber-700 dark:text-amber-400">
                Saved Report Snapshot
              </div>
              <div className="text-base font-bold text-slate-900 dark:text-slate-100">
                {reportMeta.reportName}
              </div>
            </div>
          </div>
          {reportMeta.createdAt && (
            <div className="flex items-center space-x-1.5 text-xs text-slate-600 dark:text-slate-400 font-mono">
              <Clock className="w-3.5 h-3.5" />
              <span>{new Date(reportMeta.createdAt).toLocaleString()}</span>
            </div>
          )}
        </div>
      )}

      {/* Print-only Input Summary */}
      {inputs && (
        <div className="hidden print-only mb-4 p-3 rounded-lg border border-slate-300 text-xs">
          <strong>Inputs:</strong> Length = {inputs.length}, Breadth = {inputs.breadth}, Height = {inputs.height}, User Nakshatra = {inputs.nakshatra}
        </div>
      )}

      {/* Section Header & Report Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 dark:bg-emerald-400 inline-block"></span>
            <span>CALCULATION RESULTS</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Exact mathematical evaluation per Kubera V1 specification
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          {!reportMeta && onOpenSaveModal && (
            <button
              type="button"
              id="save-report-btn"
              onClick={onOpenSaveModal}
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 shadow-md shadow-amber-500/20 transition-all"
            >
              <BookmarkPlus className="w-4 h-4" />
              <span>Save Report</span>
            </button>
          )}

          {onDownloadPdf && (
            <button
              type="button"
              id="download-pdf-btn"
              onClick={onDownloadPdf}
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:border-amber-500 dark:hover:border-amber-400 shadow-sm transition-all"
            >
              <FileDown className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span>Download PDF</span>
            </button>
          )}

          {onPrint && (
            <button
              type="button"
              id="print-report-btn"
              onClick={onPrint}
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:border-amber-500 dark:hover:border-amber-400 shadow-sm transition-all"
            >
              <Printer className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span>Print</span>
            </button>
          )}
        </div>
      </div>

      {/* Group 1: Primary Perimeter & Core Panchanga Metrics */}
      <div className="mb-5">
        <div className="text-[11px] font-bold uppercase tracking-widest text-amber-700 dark:text-amber-400/90 mb-2.5">
          Primary Area &amp; Core Vastu Metrics
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {primaryCards.map(renderCard)}
        </div>
      </div>

      {/* Group 2: Constellation, Directional & Lifespan Quotients */}
      <div>
        <div className="text-[11px] font-bold uppercase tracking-widest text-amber-700 dark:text-amber-400/90 mb-2.5">
          Nakshatram, Directional &amp; Ayushya Metrics
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {vastuCards.map(renderCard)}
        </div>
      </div>

      {/* Vaaram Ambiguity Discrepancy Note */}
      {vaaram_note && (
        <div className="print-avoid-break mt-4 p-4 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-300 dark:border-amber-500/30 text-amber-900 dark:text-amber-200/90 text-xs flex items-start space-x-3">
          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-amber-800 dark:text-amber-300">Vaaram Formula Note: </span>
            <span>{vaaram_note}</span>
          </div>
        </div>
      )}
    </div>
  );
};
