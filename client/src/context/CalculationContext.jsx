import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  calculateKubera,
  deleteSavedReport,
  getHealth,
  listSavedReports,
  renameSavedReport,
  saveReport,
  ApiError,
} from '../services/api';
import { useAuth } from './AuthContext';

const SIDEBAR_STORAGE_KEY = 'kubera_sidebar_collapsed';

const CalculationContext = createContext(null);

export const CalculationProvider = ({ children }) => {
  const { user } = useAuth();

  // Preserve calculator form values & results across sidebar navigation
  const [formValues, setFormValues] = useState({
    lengthStr: '',
    breadthStr: '',
    heightStr: '',
    nakshatraId: 1,
  });
  const [results, setResults] = useState(null);
  const [activeReportMeta, setActiveReportMeta] = useState(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [calcError, setCalcError] = useState(null);
  const [statusBanner, setStatusBanner] = useState(null);

  // Saved Reports state
  const [savedReports, setSavedReports] = useState([]);
  const [isLoadingReports, setIsLoadingReports] = useState(false);
  const [reportsDbError, setReportsDbError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState('newest');
  const [openedSavedReport, setOpenedSavedReport] = useState(null);

  // Sidebar collapse preference
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const toggleSidebarCollapsed = useCallback(() => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const fetchSavedReports = useCallback(
    async (qVal = searchQuery, sortVal = sortOrder) => {
      if (!user) {
        setSavedReports([]);
        setReportsDbError(null);
        return;
      }
      setIsLoadingReports(true);
      try {
        const health = await getHealth();
        if (health?.database && !health.database.connected) {
          setSavedReports([]);
          setReportsDbError(
            health.database.configured
              ? 'Database is currently unavailable. Please check your MongoDB Atlas connection.'
              : 'MongoDB Atlas is not configured. Set MONGODB_URI in the backend .env file to enable Saved Reports.'
          );
          return;
        }
        const data = await listSavedReports({ q: qVal, sort: sortVal });
        setSavedReports(data.reports || []);
        setReportsDbError(null);
      } catch (err) {
        setReportsDbError(
          err instanceof ApiError
            ? err.message
            : 'Unable to reach Saved Reports service.'
        );
      } finally {
        setIsLoadingReports(false);
      }
    },
    [user, searchQuery, sortOrder]
  );

  useEffect(() => {
    if (user) {
      fetchSavedReports(searchQuery, sortOrder);
    } else {
      // Clear user-scoped state cleanly on logout
      setResults(null);
      setActiveReportMeta(null);
      setOpenedSavedReport(null);
      setSavedReports([]);
      setStatusBanner(null);
      setCalcError(null);
    }
  }, [user, searchQuery, sortOrder, fetchSavedReports]);

  const runCalculation = useCallback(async (input) => {
    setIsCalculating(true);
    setCalcError(null);
    setStatusBanner(null);
    try {
      const response = await calculateKubera(input);
      setResults(response);
      setActiveReportMeta(null);
      return response;
    } catch (err) {
      setCalcError(
        err instanceof ApiError
          ? err.message
          : 'Unable to connect to the Kubera calculation backend.'
      );
      setResults(null);
      setActiveReportMeta(null);
      return null;
    } finally {
      setIsCalculating(false);
    }
  }, []);

  const resetCalculation = useCallback(() => {
    setFormValues({
      lengthStr: '',
      breadthStr: '',
      heightStr: '',
      nakshatraId: 1,
    });
    setResults(null);
    setActiveReportMeta(null);
    setCalcError(null);
    setStatusBanner(null);
  }, []);

  const saveCurrentReport = useCallback(
    async (reportName) => {
      if (!results) return null;
      const data = await saveReport(reportName, results);
      setActiveReportMeta({
        id: data.report.id,
        reportName: data.report.reportName,
        createdAt: data.report.createdAt,
      });
      setStatusBanner(`Saved report "${data.report.reportName}" to MongoDB Atlas.`);
      await fetchSavedReports(searchQuery, sortOrder);
      return data.report;
    },
    [results, fetchSavedReports, searchQuery, sortOrder]
  );

  const renameReportById = useCallback(
    async (id, newName) => {
      const data = await renameSavedReport(id, newName);
      if (activeReportMeta?.id === id) {
        setActiveReportMeta((prev) => ({
          ...prev,
          reportName: data.report.reportName,
        }));
      }
      if (openedSavedReport?.id === id) {
        setOpenedSavedReport(data.report);
      }
      await fetchSavedReports(searchQuery, sortOrder);
      return data.report;
    },
    [activeReportMeta, openedSavedReport, fetchSavedReports, searchQuery, sortOrder]
  );

  const deleteReportById = useCallback(
    async (id) => {
      await deleteSavedReport(id);
      if (activeReportMeta?.id === id) {
        setActiveReportMeta(null);
      }
      if (openedSavedReport?.id === id) {
        setOpenedSavedReport(null);
      }
      await fetchSavedReports(searchQuery, sortOrder);
    },
    [activeReportMeta, openedSavedReport, fetchSavedReports, searchQuery, sortOrder]
  );

  return (
    <CalculationContext.Provider
      value={{
        formValues,
        setFormValues,
        results,
        activeReportMeta,
        isCalculating,
        calcError,
        statusBanner,
        setStatusBanner,
        runCalculation,
        resetCalculation,
        saveCurrentReport,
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
        sidebarCollapsed,
        setSidebarCollapsed,
        toggleSidebarCollapsed,
      }}
    >
      {children}
    </CalculationContext.Provider>
  );
};

export const useCalculation = () => useContext(CalculationContext);
