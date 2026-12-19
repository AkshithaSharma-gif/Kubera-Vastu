import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Compass,
  LayoutDashboard,
  Calculator,
  BookmarkCheck,
  UserCircle,
  Settings,
  ShieldCheck,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  X
} from 'lucide-react';

export const Sidebar = ({
  user,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onLogout,
  savedCount = 0,
}) => {
  const mainItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/calculator', label: 'Vastu Calculator', icon: Calculator },
    {
      to: '/reports',
      label: 'Saved Reports',
      icon: BookmarkCheck,
      badge: savedCount > 0 ? savedCount : null,
    },
    { to: '/account', label: 'My Account', icon: UserCircle },
  ];

  const preferenceItems = [
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  const adminItems =
    user?.role === 'admin'
      ? [{ to: '/admin/users', label: 'Manage Users', icon: ShieldCheck }]
      : [];

  const linkClass = ({ isActive }) =>
    `group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
      isActive
        ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/35 shadow-sm'
        : 'text-slate-700 dark:text-slate-300 hover:bg-amber-500/10 dark:hover:bg-slate-800/70 border border-transparent'
    } ${collapsed ? 'justify-center px-2' : ''}`;

  const renderSection = (title, items) => {
    if (!items.length) return null;
    return (
      <div className="mb-5">
        {!collapsed && (
          <div className="px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">
            {title}
          </div>
        )}
        <nav className="space-y-1">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onCloseMobile}
                title={collapsed ? item.label : undefined}
                className={linkClass}
              >
                <Icon className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
                {!collapsed && (
                  <span className="flex-1 truncate">{item.label}</span>
                )}
                {!collapsed && item.badge !== undefined && item.badge !== null && (
                  <span className="px-1.5 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 font-mono text-[11px]">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>
    );
  };

  const sidebarContent = (isMobileDrawer = false) => {
    const isCollapsed = isMobileDrawer ? false : collapsed;
    return (
      <div className="h-full flex flex-col justify-between bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-r border-amber-500/20 dark:border-slate-800 theme-transition">
        {/* Top Branding & Nav */}
        <div className="p-4 overflow-y-auto">
          <div
            className={`flex items-center pb-4 mb-5 border-b border-slate-200 dark:border-slate-800 ${
              isCollapsed ? 'justify-center' : 'justify-between'
            }`}
          >
            <div className="flex items-center space-x-2.5 min-w-0">
              <div className="p-2 rounded-xl bg-gradient-to-br from-amber-500/20 to-amber-600/5 border border-amber-500/35 text-amber-600 dark:text-amber-400 shrink-0">
                <Compass className="w-5 h-5" />
              </div>
              {!isCollapsed && (
                <div className="min-w-0">
                  <div className="text-lg font-extrabold tracking-widest font-cinzel text-transparent bg-clip-text bg-gradient-to-r from-amber-700 via-amber-500 to-amber-700 dark:from-amber-200 dark:via-amber-400 dark:to-amber-100 leading-tight">
                    KUBERA
                  </div>
                  <div className="text-[10px] uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400 truncate">
                    Vastu Suite
                  </div>
                </div>
              )}
            </div>

            {isMobileDrawer ? (
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation menu"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            ) : (
              !isCollapsed && (
                <button
                  type="button"
                  id="sidebar-collapse-btn"
                  onClick={onToggleCollapse}
                  aria-label="Collapse sidebar"
                  title="Collapse sidebar"
                  className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <PanelLeftClose className="w-4 h-4" />
                </button>
              )
            )}
          </div>

          {isCollapsed && !isMobileDrawer && (
            <div className="flex justify-center mb-4">
              <button
                type="button"
                id="sidebar-expand-btn"
                onClick={onToggleCollapse}
                aria-label="Expand sidebar"
                title="Expand sidebar"
                className="p-2 rounded-lg text-slate-500 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <PanelLeftOpen className="w-4 h-4" />
              </button>
            </div>
          )}

          {renderSection('MAIN MENU', mainItems)}
          {renderSection('PREFERENCES', preferenceItems)}
          {renderSection('ADMINISTRATION', adminItems)}
        </div>

        {/* Bottom Profile & Logout */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/40">
          {!isCollapsed && user && (
            <div className="mb-3 px-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                  {user.name}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                    user.role === 'admin'
                      ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30'
                      : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25'
                  }`}
                >
                  {user.role}
                </span>
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                {user.email}
              </div>
            </div>
          )}

          <button
            type="button"
            id="sidebar-logout-btn"
            onClick={onLogout}
            title={isCollapsed ? 'Logout' : undefined}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-red-700 dark:text-red-400 bg-red-500/10 hover:bg-red-500/20 border border-red-500/25 transition-colors ${
              isCollapsed ? 'justify-center px-2' : ''
            }`}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!isCollapsed && <span>Logout</span>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop / Tablet Persistent Sidebar */}
      <aside
        id="app-sidebar"
        className={`no-print hidden md:block shrink-0 transition-all duration-200 ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-screen">{sidebarContent(false)}</div>
      </aside>

      {/* Mobile Slide-Out Drawer */}
      {mobileOpen && (
        <div
          className="no-print fixed inset-0 z-50 md:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">
            {sidebarContent(true)}
          </div>
        </div>
      )}
    </>
  );
};
