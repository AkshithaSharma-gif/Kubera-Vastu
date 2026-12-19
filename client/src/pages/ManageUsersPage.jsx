import React, { useCallback, useEffect, useState } from 'react';
import {
  ShieldCheck,
  Users,
  RefreshCw,
  AlertCircle,
  UserCheck,
  UserX
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  getAdminOverview,
  listAdminUsers,
  updateAdminUserStatus,
  ApiError,
} from '../services/api';

export const ManageUsersPage = () => {
  const { user: currentUser } = useAuth();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyUserId, setBusyUserId] = useState(null);

  const loadAdminData = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const [overviewRes, usersRes] = await Promise.all([
        getAdminOverview(),
        listAdminUsers(),
      ]);
      setStats(overviewRes.stats);
      setUsers(usersRes.users || []);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Failed to load user management data.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const handleToggleStatus = async (targetUser) => {
    const nextStatus = targetUser.status === 'active' ? 'inactive' : 'active';
    setBusyUserId(targetUser.id);
    setError('');
    try {
      const res = await updateAdminUserStatus(targetUser.id, nextStatus);
      setUsers((prev) =>
        prev.map((u) => (u.id === targetUser.id ? res.user : u))
      );
      const overviewRes = await getAdminOverview();
      setStats(overviewRes.stats);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Failed to update account status.'
      );
    } finally {
      setBusyUserId(null);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 space-y-6">
      {/* Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="glass-panel rounded-2xl p-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Total Users
          </div>
          <div className="text-2xl font-extrabold font-mono text-slate-900 dark:text-slate-100 mt-1 flex items-center gap-2">
            <Users className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span>{stats ? stats.totalUsers : '—'}</span>
          </div>
        </div>
        <div className="glass-panel rounded-2xl p-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Active Accounts
          </div>
          <div className="text-2xl font-extrabold font-mono text-emerald-700 dark:text-emerald-400 mt-1">
            {stats ? stats.activeUsers : '—'}
          </div>
        </div>
        <div className="glass-panel rounded-2xl p-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Inactive Accounts
          </div>
          <div className="text-2xl font-extrabold font-mono text-slate-600 dark:text-slate-400 mt-1">
            {stats ? stats.inactiveUsers : '—'}
          </div>
        </div>
        <div className="glass-panel rounded-2xl p-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Total Saved Reports
          </div>
          <div className="text-2xl font-extrabold font-mono text-amber-700 dark:text-amber-400 mt-1">
            {stats ? stats.totalReports : '—'}
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="glass-panel rounded-2xl overflow-hidden shadow-xl">
        <div className="px-6 py-4 bg-slate-50/90 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center space-x-2.5">
            <ShieldCheck className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Registered User Accounts
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Inspect account report counts and activate or deactivate access
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={loadAdminData}
            disabled={isLoading}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:border-amber-500"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {error && (
          <div className="m-6 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/35 border border-red-300 dark:border-red-500/40 text-red-700 dark:text-red-300 text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {isLoading ? (
          <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            Loading user accounts...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold bg-slate-100/70 dark:bg-slate-950/40">
                  <th className="py-3.5 pl-6 pr-3">Name</th>
                  <th className="py-3.5 px-3">Email</th>
                  <th className="py-3.5 px-3">Role</th>
                  <th className="py-3.5 px-3">Registered</th>
                  <th className="py-3.5 px-3 text-right">Reports</th>
                  <th className="py-3.5 px-3">Status</th>
                  <th className="py-3.5 pl-3 pr-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/60">
                {users.map((u) => {
                  const isSelf = currentUser?.id === u.id;
                  const isBusy = busyUserId === u.id;
                  const isActive = u.status === 'active';
                  return (
                    <tr key={u.id} className="hover:bg-amber-50/40 dark:hover:bg-slate-900/50">
                      <td className="py-3.5 pl-6 pr-3 font-semibold text-slate-900 dark:text-slate-100">
                        {u.name}
                        {isSelf && (
                          <span className="ml-2 text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300">
                            You
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-3 font-mono text-xs text-slate-700 dark:text-slate-300">
                        {u.email}
                      </td>
                      <td className="py-3.5 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                            u.role === 'admin'
                              ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
                              : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 font-mono text-xs text-slate-600 dark:text-slate-400">
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono font-bold text-slate-900 dark:text-slate-100">
                        {u.reportCount ?? 0}
                      </td>
                      <td className="py-3.5 px-3">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                            isActive
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                              : 'bg-red-500/15 text-red-700 dark:text-red-400'
                          }`}
                        >
                          {u.status}
                        </span>
                      </td>
                      <td className="py-3.5 pl-3 pr-6 text-right">
                        <button
                          type="button"
                          disabled={isSelf || isBusy}
                          onClick={() => handleToggleStatus(u)}
                          className={`inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
                            isActive
                              ? 'bg-red-500/10 hover:bg-red-500/20 text-red-700 dark:text-red-400 border-red-500/25'
                              : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border-emerald-500/25'
                          }`}
                        >
                          {isActive ? (
                            <>
                              <UserX className="w-3.5 h-3.5" />
                              <span>{isBusy ? 'Updating...' : 'Deactivate'}</span>
                            </>
                          ) : (
                            <>
                              <UserCheck className="w-3.5 h-3.5" />
                              <span>{isBusy ? 'Updating...' : 'Activate'}</span>
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
