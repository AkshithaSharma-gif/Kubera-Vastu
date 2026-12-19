import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Calculator,
  BookmarkCheck,
  ShieldCheck,
  Users,
  ArrowRight,
  FileDown,
  FolderOpen,
  Sparkles,
  UserCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCalculation } from '../context/CalculationContext';
import { getAdminOverview } from '../services/api';
import { generateKuberaPdf } from '../services/pdfExport';

export const DashboardPage = () => {
  const { user } = useAuth();
  const { savedReports, isLoadingReports, setOpenedSavedReport } = useCalculation();
  const navigate = useNavigate();

  const [adminStats, setAdminStats] = useState(null);

  useEffect(() => {
    let active = true;
    if (user?.role === 'admin') {
      getAdminOverview()
        .then((data) => {
          if (active) setAdminStats(data.stats);
        })
        .catch(() => {
          if (active) setAdminStats(null);
        });
    } else {
      setAdminStats(null);
    }
    return () => {
      active = false;
    };
  }, [user]);

  const recentReports = savedReports.slice(0, 5);

  const handleOpenRecent = (report) => {
    setOpenedSavedReport(report);
    navigate('/reports');
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 space-y-6">
      {/* Welcome Banner */}
      <section className="glass-panel-gold rounded-2xl p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div>
            <div className="inline-flex items-center space-x-2 text-xs font-semibold uppercase tracking-widest text-amber-700 dark:text-amber-400 mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Welcome Back</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
              Hello, {user?.name}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
              Manage your Vastu evaluations, Tarabalam recommendations, and client-ready PDF reports.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/calculator"
              className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 shadow-md shadow-amber-500/20 transition-all"
            >
              <Calculator className="w-4 h-4" />
              <span>New Calculation</span>
            </Link>

            <Link
              to="/reports"
              className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:border-amber-500 transition-all"
            >
              <BookmarkCheck className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span>View Saved Reports</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Personal Metrics Row */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              My Saved Reports
            </span>
            <BookmarkCheck className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="text-3xl font-extrabold font-mono text-slate-900 dark:text-slate-100">
            {isLoadingReports ? '…' : savedReports.length}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Private snapshots owned by your account
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Account Role &amp; Status
            </span>
            <UserCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xl font-bold capitalize text-slate-900 dark:text-slate-100">
              {user?.role}
            </span>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold uppercase bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25">
              {user?.status}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 truncate">
            {user?.email}
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Member Since
            </span>
            <Calculator className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="text-lg font-bold font-mono text-slate-900 dark:text-slate-100">
            {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}
          </div>
          <Link
            to="/account"
            className="inline-flex items-center space-x-1 text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline mt-1"
          >
            <span>Account details</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      {/* Admin Overview Section (Admin Only) */}
      {user?.role === 'admin' && (
        <section className="glass-panel-gold rounded-2xl p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div className="flex items-center space-x-2.5">
              <ShieldCheck className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Administration Overview
              </h3>
            </div>
            <Link
              to="/admin/users"
              className="inline-flex items-center space-x-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline"
            >
              <span>Manage Users</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-white/75 dark:bg-slate-900/75 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] uppercase text-slate-500 dark:text-slate-400 font-semibold">
                Total Users
              </div>
              <div className="text-2xl font-bold font-mono text-slate-900 dark:text-slate-100 mt-1 flex items-center gap-2">
                <Users className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>{adminStats ? adminStats.totalUsers : '—'}</span>
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-white/75 dark:bg-slate-900/75 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] uppercase text-slate-500 dark:text-slate-400 font-semibold">
                Active Users
              </div>
              <div className="text-2xl font-bold font-mono text-emerald-700 dark:text-emerald-400 mt-1">
                {adminStats ? adminStats.activeUsers : '—'}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-white/75 dark:bg-slate-900/75 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] uppercase text-slate-500 dark:text-slate-400 font-semibold">
                Inactive Users
              </div>
              <div className="text-2xl font-bold font-mono text-slate-600 dark:text-slate-400 mt-1">
                {adminStats ? adminStats.inactiveUsers : '—'}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-white/75 dark:bg-slate-900/75 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] uppercase text-slate-500 dark:text-slate-400 font-semibold">
                All Stored Reports
              </div>
              <div className="text-2xl font-bold font-mono text-amber-700 dark:text-amber-400 mt-1">
                {adminStats ? adminStats.totalReports : '—'}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Recently Saved Reports */}
      <section className="glass-panel rounded-2xl overflow-hidden shadow-lg">
        <div className="px-6 py-4 bg-slate-50/90 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
            Recently Saved Reports
          </h3>
          <Link
            to="/reports"
            className="text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline inline-flex items-center space-x-1"
          >
            <span>All reports</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="p-6">
          {recentReports.length === 0 ? (
            <div className="text-center py-6 text-sm text-slate-500 dark:text-slate-400">
              No saved reports yet. Start a calculation in the Vastu Calculator to save your first report.
            </div>
          ) : (
            <div className="space-y-3">
              {recentReports.map((report) => (
                <div
                  key={report.id}
                  className="p-4 rounded-xl bg-slate-50/80 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-slate-900 dark:text-slate-100 truncate">
                      {report.reportName}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400 font-mono mt-0.5 flex flex-wrap gap-x-3">
                      <span>
                        {report.inputs?.length} × {report.inputs?.breadth} × {report.inputs?.height}
                      </span>
                      <span>Area: {report.calculations?.area}</span>
                      <span>
                        {report.calculations?.nakshatram} — {report.nakshatra_name}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleOpenRecent(report)}
                      className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500/15 hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 border border-amber-500/30"
                    >
                      <FolderOpen className="w-3.5 h-3.5" />
                      <span>Open</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        generateKuberaPdf(report, {
                          id: report.id,
                          reportName: report.reportName,
                          createdAt: report.createdAt,
                        })
                      }
                      className="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 hover:border-amber-500"
                    >
                      <FileDown className="w-3.5 h-3.5" />
                      <span>PDF</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
