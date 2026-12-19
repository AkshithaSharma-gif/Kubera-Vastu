import React from 'react';
import { UserCircle, Mail, ShieldCheck, Calendar, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const MyAccountPage = () => {
  const { user } = useAuth();

  if (!user) return null;

  const fields = [
    { label: 'Full Name', value: user.name, icon: UserCircle },
    { label: 'Email Address', value: user.email, icon: Mail },
    { label: 'Account Role', value: user.role === 'admin' ? 'Administrator' : 'Regular User', icon: ShieldCheck },
    { label: 'Account Status', value: user.status === 'active' ? 'Active' : 'Inactive', icon: CheckCircle2 },
    {
      label: 'Account Created',
      value: user.createdAt ? new Date(user.createdAt).toLocaleString() : '—',
      icon: Calendar,
    },
  ];

  return (
    <div className="w-full max-w-3xl mx-auto px-4 sm:px-6">
      <div className="glass-panel rounded-2xl p-6 sm:p-8 shadow-xl">
        <div className="pb-5 mb-6 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            My Account
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
            Your registered KUBERA profile and access permissions
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {fields.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.label}
                className="p-4 rounded-xl bg-slate-50/80 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800"
              >
                <div className="flex items-center space-x-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  <Icon className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span>{f.label}</span>
                </div>
                <div className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 break-words">
                  {f.value}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
