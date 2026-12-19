import React, { useState } from 'react';
import {
  BookmarkCheck,
  Search,
  ArrowUpDown,
  FolderOpen,
  Pencil,
  Trash2,
  FileDown,
  Printer,
  AlertTriangle,
  RefreshCw,
  Check,
  X
} from 'lucide-react';

export const SavedReportsSection = ({
  reports = [],
  isLoading = false,
  dbError = null,
  searchQuery = '',
  sortOrder = 'newest',
  activeReportId = null,
  onSearchChange,
  onSortChange,
  onRefresh,
  onOpenReport,
  onRenameReport,
  onDeleteReport,
  onDownloadReportPdf,
  onPrintReport,
}) => {
  const [renamingId, setRenamingId] = useState(null);
  const [renameValue, setRenameValue] = useState('');
  const [renameError, setRenameError] = useState('');
  const [confirmDeleteReport, setConfirmDeleteReport] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const startRename = (report) => {
    setRenamingId(report.id);
    setRenameValue(report.reportName);
    setRenameError('');
  };

  const cancelRename = () => {
    setRenamingId(null);
    setRenameValue('');
    setRenameError('');
  };

  const submitRename = async (id) => {
    const trimmed = renameValue.trim();
    if (!trimmed) {
      setRenameError('Name cannot be empty.');
      return;
    }
    setBusyId(id);
    try {
      await onRenameReport(id, trimmed);
      setRenamingId(null);
      setRenameError('');
    } catch (err) {
      setRenameError(err.message || 'Failed to rename report.');
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeleteReport) return;
    setBusyId(confirmDeleteReport.id);
    try {
      await onDeleteReport(confirmDeleteReport.id);
      setConfirmDeleteReport(null);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section
      id="saved-reports-section"
      className="no-print w-full max-w-4xl mx-auto px-4 mb-12"
    >
      <div className="glass-panel rounded-2xl overflow-hidden shadow-xl">
        {/* Header */}
        <div className="px-6 py-5 bg-slate-50/90 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/25">
              <BookmarkCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                SAVED REPORTS
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Persistent MongoDB Atlas snapshots — view, rename, print, or export to PDF
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={isLoading}
            className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:border-amber-500 transition-colors self-start sm:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {/* Search & Sort Toolbar */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/30 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="saved-reports-search"
              type="text"
              placeholder="Search saved reports by client or report name..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 text-xs sm:text-sm border border-slate-300 dark:border-slate-700 focus:border-amber-500 dark:focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 transition-all"
            />
          </div>

          <div className="flex items-center space-x-2">
            <ArrowUpDown className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
            <select
              id="saved-reports-sort"
              aria-label="Sort saved reports"
              value={sortOrder}
              onChange={(e) => onSortChange(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-medium border border-slate-300 dark:border-slate-700 focus:border-amber-500 dark:focus:border-amber-400 focus:outline-none cursor-pointer"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {dbError ? (
            <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/25 border border-amber-300 dark:border-amber-500/35 text-amber-900 dark:text-amber-200 text-xs sm:text-sm flex items-start space-x-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold">Saved Reports Unavailable</div>
                <p className="mt-0.5 text-amber-800/90 dark:text-amber-300/90">{dbError}</p>
              </div>
            </div>
          ) : isLoading ? (
            <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              Loading saved reports...
            </div>
          ) : reports.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              {searchQuery.trim()
                ? 'No saved reports match your search.'
                : 'No saved reports yet. Calculate a Vastu report and click "Save Report" to store it.'}
            </div>
          ) : (
            <div className="space-y-3">
              {reports.map((report) => {
                const isActive = activeReportId === report.id;
                const isRenaming = renamingId === report.id;
                const isBusy = busyId === report.id;

                return (
                  <div
                    key={report.id}
                    className={`rounded-xl p-4 border transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                      isActive
                        ? 'bg-amber-500/10 border-amber-500/50 dark:bg-amber-950/25 dark:border-amber-400/50'
                        : 'bg-slate-50/80 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 hover:border-amber-500/40'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      {isRenaming ? (
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={renameValue}
                              maxLength={120}
                              onChange={(e) => setRenameValue(e.target.value)}
                              className="flex-1 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm border border-amber-500 focus:outline-none"
                              aria-label="New report name"
                            />
                            <button
                              type="button"
                              onClick={() => submitRename(report.id)}
                              disabled={isBusy}
                              aria-label="Confirm rename"
                              className="p-1.5 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/25"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={cancelRename}
                              disabled={isBusy}
                              aria-label="Cancel rename"
                              className="p-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                          {renameError && (
                            <p className="text-xs text-red-600 dark:text-red-400">{renameError}</p>
                          )}
                        </div>
                      ) : (
                        <>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 truncate">
                              {report.reportName}
                            </h3>
                            {isActive && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-500/20 text-amber-700 dark:text-amber-300">
                                Viewing
                              </span>
                            )}
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-400 font-mono">
                            <span>
                              {report.inputs?.length} × {report.inputs?.breadth} × {report.inputs?.height}
                            </span>
                            <span>Area: {report.calculations?.area}</span>
                            <span>
                              Nakshatram: {report.calculations?.nakshatram} ({report.nakshatra_name})
                            </span>
                            <span className="font-sans text-[11px] text-slate-500">
                              {report.createdAt
                                ? new Date(report.createdAt).toLocaleString()
                                : ''}
                            </span>
                          </div>
                        </>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onOpenReport(report)}
                        className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500/15 hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 border border-amber-500/30 transition-colors"
                      >
                        <FolderOpen className="w-3.5 h-3.5" />
                        <span>Open</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => startRename(report)}
                        title="Rename report"
                        className="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 hover:border-amber-500 transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Rename</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onDownloadReportPdf(report)}
                        title="Download PDF"
                        className="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 hover:border-amber-500 transition-colors"
                      >
                        <FileDown className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">PDF</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onPrintReport(report)}
                        title="Print report"
                        className="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 hover:border-amber-500 transition-colors"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Print</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setConfirmDeleteReport(report)}
                        title="Delete report"
                        className="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-red-500/10 hover:bg-red-500/20 text-red-700 dark:text-red-400 border border-red-500/25 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Delete</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {confirmDeleteReport && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-confirm-title"
        >
          <div className="w-full max-w-sm glass-panel rounded-2xl p-6 shadow-2xl border border-red-500/35">
            <h3
              id="delete-confirm-title"
              className="text-base font-bold text-slate-900 dark:text-slate-100 mb-2"
            >
              Delete Saved Report?
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mb-5">
              Are you sure you want to permanently delete{' '}
              <strong className="text-slate-900 dark:text-slate-200">
                {confirmDeleteReport.reportName}
              </strong>
              ? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDeleteReport(null)}
                disabled={busyId === confirmDeleteReport.id}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                id="confirm-delete-report-btn"
                onClick={handleConfirmDelete}
                disabled={busyId === confirmDeleteReport.id}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-500 text-white transition-colors"
              >
                {busyId === confirmDeleteReport.id ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
