import React, { useEffect, useState } from 'react';
import { BookmarkPlus, X, AlertCircle } from 'lucide-react';

export const SaveReportModal = ({
  isOpen,
  onClose,
  onSave,
  isSaving = false,
  serverError = null,
}) => {
  const [reportName, setReportName] = useState('');
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setReportName('');
      setValidationError('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = reportName.trim();
    if (!trimmed) {
      setValidationError('Please enter a client or report name.');
      return;
    }
    if (trimmed.length > 120) {
      setValidationError('Report name must be 120 characters or fewer.');
      return;
    }
    setValidationError('');
    onSave(trimmed);
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="save-report-modal-title"
    >
      <div className="w-full max-w-md glass-panel rounded-2xl p-6 shadow-2xl border border-amber-500/30">
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <BookmarkPlus className="w-5 h-5" />
            </div>
            <h3
              id="save-report-modal-title"
              className="text-lg font-bold text-slate-900 dark:text-slate-100"
            >
              Save Calculation Report
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="space-y-2 mb-5">
            <label
              htmlFor="report-name-input"
              className="block text-sm font-semibold text-slate-700 dark:text-slate-300"
            >
              Client or Report Name <span className="text-amber-600 dark:text-amber-400">*</span>
            </label>
            <input
              id="report-name-input"
              type="text"
              maxLength={120}
              autoFocus
              placeholder="e.g. Sharma Residence — East Plot"
              value={reportName}
              onChange={(e) => {
                setReportName(e.target.value);
                if (validationError) setValidationError('');
              }}
              className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 text-sm border border-slate-300 dark:border-slate-700 focus:border-amber-500 dark:focus:border-amber-400 focus:ring-2 focus:ring-amber-500/20 focus:outline-none transition-all"
            />
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Saves a permanent snapshot of all dimensions, Vastu metrics, Tarabalam, and recommendations.
            </p>

            {(validationError || serverError) && (
              <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-300 dark:border-red-500/40 text-red-700 dark:text-red-300 text-xs flex items-start space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{validationError || serverError}</span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              id="confirm-save-report-btn"
              disabled={isSaving}
              className="px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 shadow-md shadow-amber-500/20 disabled:opacity-50 transition-all"
            >
              {isSaving ? 'Saving...' : 'Save Report'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
