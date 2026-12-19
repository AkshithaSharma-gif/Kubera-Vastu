import React, { useState } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { InfoBanner } from '../components/InfoBanner';
import { InputForm } from '../components/InputForm';
import { ResultsDisplay } from '../components/ResultsDisplay';
import { TarabalamRecommendations } from '../components/TarabalamRecommendations';
import { CalculationDetails } from '../components/CalculationDetails';
import { SaveReportModal } from '../components/SaveReportModal';
import { useCalculation } from '../context/CalculationContext';
import { generateKuberaPdf } from '../services/pdfExport';
import { ApiError } from '../services/api';

export const CalculatorPage = () => {
  const {
    formValues,
    setFormValues,
    results,
    activeReportMeta,
    isCalculating,
    calcError,
    statusBanner,
    runCalculation,
    resetCalculation,
    saveCurrentReport,
  } = useCalculation();

  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [isSavingReport, setIsSavingReport] = useState(false);
  const [saveModalError, setSaveModalError] = useState(null);

  const handleSaveReport = async (reportName) => {
    setIsSavingReport(true);
    setSaveModalError(null);
    try {
      await saveCurrentReport(reportName);
      setIsSaveModalOpen(false);
    } catch (err) {
      setSaveModalError(
        err instanceof ApiError ? err.message : 'Failed to save report.'
      );
    } finally {
      setIsSavingReport(false);
    }
  };

  return (
    <div>
      <InfoBanner />

      {calcError && (
        <div className="no-print w-full max-w-4xl mx-auto px-4 mb-6">
          <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-500/50 text-red-800 dark:text-red-200 text-sm flex items-start space-x-3 shadow-lg">
            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Error: </span>
              <span>{calcError}</span>
            </div>
          </div>
        </div>
      )}

      {statusBanner && (
        <div className="no-print w-full max-w-4xl mx-auto px-4 mb-6">
          <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-500/50 text-emerald-800 dark:text-emerald-200 text-sm flex items-center space-x-3 shadow-md">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{statusBanner}</span>
          </div>
        </div>
      )}

      <InputForm
        values={formValues}
        onValuesChange={setFormValues}
        onCalculate={runCalculation}
        onReset={resetCalculation}
        isLoading={isCalculating}
      />

      {results && (
        <>
          <ResultsDisplay
            data={results}
            reportMeta={activeReportMeta}
            onOpenSaveModal={() => {
              setSaveModalError(null);
              setIsSaveModalOpen(true);
            }}
            onDownloadPdf={() => generateKuberaPdf(results, activeReportMeta)}
            onPrint={() => window.print()}
          />
          {results.tarabalam && (
            <TarabalamRecommendations
              tarabalam={results.tarabalam}
              recommendations={results.recommendations}
            />
          )}
          <CalculationDetails details={results.details} />
        </>
      )}

      <SaveReportModal
        isOpen={isSaveModalOpen}
        onClose={() => setIsSaveModalOpen(false)}
        onSave={handleSaveReport}
        isSaving={isSavingReport}
        serverError={saveModalError}
      />
    </div>
  );
};
