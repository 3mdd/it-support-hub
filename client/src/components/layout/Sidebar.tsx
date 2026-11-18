import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  BookOpen,
  Wrench,
  Database,
  CheckSquare,
  Settings,
  Server,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export const Sidebar: React.FC = () => {
  const { t, isRtl } = useLanguage();
  const location = useLocation();

  const navItems = [
    {
      to: '/dashboard',
      label: t.nav.dashboard,
      icon: LayoutDashboard,
    },
    {
      to: '/clients',
      label: t.nav.clients,
      icon: Users,
      // Active for client-specific child routes per Handoff Section 4
      isActive: (path: string) => path.startsWith('/clients'),
    },
    {
      to: '/knowledge-center',
      label: t.nav.knowledgeCenter,
      icon: BookOpen,
      isActive: (path: string) => path.startsWith('/knowledge-center'),
    },
    {
      to: '/software-tools',
      label: t.nav.softwareTools,
      icon: Wrench,
      isActive: (path: string) => path.startsWith('/software-tools'),
    },
    {
      to: '/sql-scripts',
      label: t.nav.sqlScripts,
      icon: Database,
      isActive: (path: string) => path.startsWith('/sql-scripts'),
    },
    {
      to: '/checklists',
      label: t.nav.checklists,
      icon: CheckSquare,
      isActive: (path: string) => path.startsWith('/checklists'),
    },
  ];

  return (
    <aside
      className={`sticky top-0 h-screen w-72 shrink-0 flex flex-col bg-slate-900 text-slate-300 z-30 select-none ${
        isRtl ? 'border-l border-slate-800' : 'border-r border-slate-800'
      }`}
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center gap-3 px-5 border-b border-slate-800/80 bg-slate-950/40">
        <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 shrink-0">
          <Server className="w-5 h-5" />
        </div>
        <div className="flex flex-col min-w-0">
          <span className="font-bold text-white text-base tracking-tight leading-tight truncate">
            {t.app.brand}
          </span>
          <span className="text-[10px] tracking-wider text-blue-400 font-semibold uppercase leading-none mt-0.5 truncate">
            {t.app.subtitle}
          </span>
        </div>
      </div>

      {/* Primary Navigation - 6 Items */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = item.isActive
            ? item.isActive(location.pathname)
            : location.pathname === item.to;

          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-slate-400'}`} />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Anchored Bottom Navigation: Settings */}
      <div className="p-3 border-t border-slate-800/80 bg-slate-950/20">
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              isActive
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
            }`
          }
        >
          <Settings className="w-4 h-4 shrink-0 text-slate-400" />
          <span className="truncate">{t.nav.settings}</span>
        </NavLink>
      </div>
    </aside>
  );
};
