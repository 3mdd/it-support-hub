import React from 'react';
import { LucideIcon, ChevronRight, ChevronLeft, CheckCircle2, Clock } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

interface RoutePlaceholderProps {
  title: string;
  subtitle: string;
  icon: LucideIcon;
  badgeText: string;
  isApprovedModule?: boolean;
  notes: string[];
}

export const RoutePlaceholder: React.FC<RoutePlaceholderProps> = ({
  title,
  subtitle,
  icon: Icon,
  badgeText,
  isApprovedModule = false,
  notes,
}) => {
  const { isRtl, t } = useLanguage();
  const Chevron = isRtl ? ChevronLeft : ChevronRight;

  return (
    <div className="space-y-6">
      {/* Breadcrumb Bar */}
      <nav className="flex items-center gap-2 text-xs text-slate-500 font-medium">
        <span className="hover:text-slate-800 transition-colors">{t.breadcrumbs.home}</span>
        <Chevron className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        <span className="text-slate-900 font-semibold">{title}</span>
      </nav>

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-200">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center shrink-0 shadow-2xs">
            <Icon className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                {title}
              </h1>
              <span
                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border whitespace-nowrap ${
                  isApprovedModule
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-amber-50 text-amber-700 border-amber-200'
                }`}
              >
                {badgeText}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">{subtitle}</p>
          </div>
        </div>
      </div>

      {/* Status Notice Card */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <div className="flex items-start gap-4">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              isApprovedModule
                ? 'bg-emerald-100 text-emerald-700'
                : 'bg-amber-100 text-amber-700'
            }`}
          >
            {isApprovedModule ? (
              <CheckCircle2 className="w-5 h-5" />
            ) : (
              <Clock className="w-5 h-5" />
            )}
          </div>
          <div className="space-y-2 flex-1">
            <h3 className="text-sm font-bold text-slate-900">
              {isApprovedModule
                ? t.placeholders.designedApprovedNotice
                : t.placeholders.plannedNotice}
            </h3>
            <ul className="text-xs text-slate-600 space-y-1.5 list-disc list-inside">
              {notes.map((note, idx) => (
                <li key={idx} className="leading-relaxed">
                  {note}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
