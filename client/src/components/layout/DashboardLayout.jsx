import React, { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCalculation } from '../../context/CalculationContext';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

const PAGE_TITLES = {
  '/dashboard': 'Dashboard',
  '/calculator': 'Vastu Calculator',
  '/reports': 'Saved Reports',
  '/account': 'My Account',
  '/settings': 'Settings',
  '/admin/users': 'Manage Users',
};

export const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const { savedReports, sidebarCollapsed, toggleSidebarCollapsed } = useCalculation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const pageTitle = PAGE_TITLES[location.pathname] || 'KUBERA';

  const handleLogout = async () => {
    setMobileMenuOpen(false);
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-slate-900 dark:bg-slate-950 dark:text-slate-100 flex selection:bg-amber-500 selection:text-slate-950 theme-transition">
      {/* Ambient lighting */}
      <div className="no-print fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-amber-500/10 blur-[130px] rounded-full"></div>
        <div className="absolute top-1/3 -left-40 w-[500px] h-[300px] bg-emerald-500/5 blur-[120px] rounded-full"></div>
        <div className="absolute top-2/3 -right-40 w-[500px] h-[300px] bg-sky-500/5 blur-[120px] rounded-full"></div>
      </div>

      <Sidebar
        user={user}
        collapsed={sidebarCollapsed}
        onToggleCollapse={toggleSidebarCollapsed}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onLogout={handleLogout}
        savedCount={savedReports.length}
      />

      <div className="relative z-10 flex-1 min-w-0 flex flex-col justify-between">
        <div>
          <TopBar
            pageTitle={pageTitle}
            user={user}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
          />
          <main className="py-6 sm:py-8">
            <Outlet />
          </main>
        </div>

        <footer className="no-print border-t border-slate-200 dark:border-slate-900 py-5 text-center text-xs text-slate-500">
          <p>© 2026 KUBERA — Vastu Calculator Engine &amp; Nakshatra Tarabalam Recommendations.</p>
        </footer>
      </div>
    </div>
  );
};
