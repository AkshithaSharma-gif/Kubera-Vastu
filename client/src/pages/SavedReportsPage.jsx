import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { SavedReportsSection } from '../components/SavedReportsSection';
import { ResultsDisplay } from '../components/ResultsDisplay';
import { TarabalamRecommendations } from '../components/TarabalamRecommendations';
import { CalculationDetails } from '../components/CalculationDetails';
import { useCalculation } from '../context/CalculationContext';
import { generateKuberaPdf } from '../services/pdfExport';

export const SavedReportsPage = () => {
  const {
    savedReports,
    isLoadingReports,
    reportsDbError,
    searchQuery,
    setSearchQuery,
    sortOrder,
    setSortOrder,
    fetchSavedReports,
    openedSavedReport,
    setOpenedSavedReport,
    renameReportById,
    deleteReportById,
  } = useCalculation();

  const openedMeta = openedSavedReport
    ? {
        id: openedSavedReport.id,
        reportName: openedSavedReport.reportName,
        createdAt: openedSavedReport.createdAt,
      }
    : null;

  const handlePrintReport = (report) => {
    setOpenedSavedReport(report);
    setTimeout(() => window.print(), 150);
  };

  return (
    <div>
      {openedSavedReport && (
        <div className="mb-8">
          <div className="no-print w-full max-w-4xl mx-auto px-4 mb-4">
            <button
              type="button"
              onClick={() => setOpenedSavedReport(null)}
              className="inline-flex items-center space-x-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Close report preview</span>
            </button>
          </div>

          <ResultsDisplay
            data={openedSavedReport}
            reportMeta={openedMeta}
            onDownloadPdf={() => generateKuberaPdf(openedSavedReport, openedMeta)}
            onPrint={() => window.print()}
          />
          {openedSavedReport.tarabalam && (
            <TarabalamRecommendations
              tarabalam={openedSavedReport.tarabalam}
              recommendations={openedSavedReport.recommendations}
            />
          )}
          <CalculationDetails details={openedSavedReport.details} />
        </div>
      )}

      <SavedReportsSection
        reports={savedReports}
        isLoading={isLoadingReports}
        dbError={reportsDbError}
        searchQuery={searchQuery}
        sortOrder={sortOrder}
        activeReportId={openedSavedReport?.id || null}
        onSearchChange={setSearchQuery}
        onSortChange={setSortOrder}
        onRefresh={() => fetchSavedReports(searchQuery, sortOrder)}
        onOpenReport={(report) => {
          setOpenedSavedReport(report);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onRenameReport={renameReportById}
        onDeleteReport={deleteReportById}
        onDownloadReportPdf={(report) =>
          generateKuberaPdf(report, {
            id: report.id,
            reportName: report.reportName,
            createdAt: report.createdAt,
          })
        }
        onPrintReport={handlePrintReport}
      />
    </div>
  );
};
