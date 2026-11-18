import React from 'react';
import { Search, Globe, LogOut, User as UserIcon } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';

export const Header: React.FC = () => {
  const { t, language, toggleLanguage, isRtl } = useLanguage();
  const { user, logout } = useAuth();

  const userDisplayName = isRtl
    ? user?.fullNameAr || user?.fullNameEn || user?.username
    : user?.fullNameEn || user?.fullNameAr || user?.username;

  const roleDisplay = user?.role ? t.roles[user.role] || user.role : '';

  return (
    <header className="h-16 shrink-0 bg-white border-b border-slate-200 px-6 flex items-center justify-between gap-4 sticky top-0 z-20 shadow-xs">
      {/* Global Search Bar */}
      <div className="flex-1 max-w-xl">
        <div className="relative">
          <div
            className={`absolute inset-y-0 flex items-center pointer-events-none text-slate-400 ${
              isRtl ? 'right-3' : 'left-3'
            }`}
          >
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            placeholder={t.app.searchPlaceholder}
            className={`w-full h-10 rounded-lg bg-slate-100/80 border border-slate-200/80 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all ${
              isRtl ? 'pr-9 pl-4' : 'pl-9 pr-4'
            }`}
          />
        </div>
      </div>

      {/* Header Actions */}
      <div className="flex items-center gap-3 shrink-0">
        {/* Language Toggle */}
        <button
          onClick={toggleLanguage}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
          title={isRtl ? 'Switch to English' : 'التحويل إلى العربية'}
        >
          <Globe className="w-3.5 h-3.5 text-slate-500" />
          <span>{language === 'EN' ? 'العربية' : 'English'}</span>
        </button>

        <div className="h-5 w-px bg-slate-200" />

        {/* User Profile Badge */}
        {user && (
          <div className="flex items-center gap-2.5 px-2 py-1">
            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs uppercase shrink-0 border border-blue-200">
              {user.username.slice(0, 2)}
            </div>
            <div className="hidden sm:flex flex-col text-xs leading-tight">
              <span className="font-semibold text-slate-800 truncate max-w-[140px]">
                {userDisplayName}
              </span>
              <span className="text-[11px] text-slate-500 font-medium truncate max-w-[140px]">
                {roleDisplay}
              </span>
            </div>
          </div>
        )}

        {/* Logout Action */}
        <button
          onClick={logout}
          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
          title={t.auth.logout}
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
