import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  KeyRound,
  CheckSquare,
  Clock,
  PlayCircle,
  CheckCircle2,
  BookOpen,
  HelpCircle,
  Wrench,
  Database,
  ArrowUpRight,
  RefreshCw,
  AlertCircle,
  Loader2,
  ShieldAlert,
  Server,
  Activity,
  User,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

interface DashboardData {
  counts: {
    activeClients: number;
    dataCollections: number;
    storedCredentials: number;
    networkPaths: number;
    approvedChecklists: number;
    pendingApprovalChecklists: number;
    inProgressExecutions: number;
    completedExecutions: number;
    knowledgeArticles: number;
    troubleshootingIssues: number;
    softwareTools: number;
    sqlSnippets: number;
  };
  recentAuditLogs: Array<{
    id: string;
    action: string;
    entityType: string;
    entityId: string | null;
    details: string | null;
    detailsParsed: any;
    createdAt: string;
    ipAddress: string | null;
    user: {
      id: string;
      username: string;
      fullNameEn: string;
      fullNameAr: string;
      role: string;
    } | null;
    client: {
      id: string;
      code: string;
      nameEn: string;
      nameAr: string;
    } | null;
  }>;
}

export const DashboardPage: React.FC = () => {
  const { t, isRtl } = useLanguage();
  const { user } = useAuth();

  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/dashboard/summary', { credentials: 'include' });
      const json = await res.json();
      if (json.success && json.data) {
        setData(json.data);
      } else {
        setError(json.message || 'Failed to load dashboard summary.');
      }
    } catch (err: any) {
      console.error('Error fetching dashboard summary:', err);
      setError(err.message || 'Network error fetching dashboard.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const getActionBadgeClass = (action: string) => {
    if (action.includes('CREATED') || action.includes('APPROVED') || action.includes('PUBLISHED') || action.includes('COMPLETED')) {
      return 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200';
    }
    if (action.includes('UPDATE') || action.includes('EDIT')) {
      return 'bg-blue-50 text-blue-700 ring-1 ring-blue-200';
    }
    if (action.includes('DELETED') || action.includes('REJECTED') || action.includes('DEACTIVATED')) {
      return 'bg-rose-50 text-rose-700 ring-1 ring-rose-200';
    }
    if (action.includes('SUBMITTED') || action.includes('REVEAL') || action.includes('VIEW')) {
      return 'bg-amber-50 text-amber-700 ring-1 ring-amber-200';
    }
    return 'bg-slate-100 text-slate-700 ring-1 ring-slate-200';
  };

  const formatTimeAgo = (dateStr: string) => {
    try {
      const diffMs = Date.now() - new Date(dateStr).getTime();
      const diffMins = Math.floor(diffMs / 60000);
      if (diffMins < 1) return isRtl ? 'الآن' : 'just now';
      if (diffMins < 60) return isRtl ? `منذ ${diffMins} دقيقة` : `${diffMins}m ago`;
      const diffHours = Math.floor(diffMins / 60);
      if (diffHours < 24) return isRtl ? `منذ ${diffHours} ساعة` : `${diffHours}h ago`;
      const diffDays = Math.floor(diffHours / 24);
      return isRtl ? `منذ ${diffDays} يوم` : `${diffDays}d ago`;
    } catch {
      return dateStr;
    }
  };

  const getDetailsSummary = (log: DashboardData['recentAuditLogs'][0]) => {
    if (log.detailsParsed && typeof log.detailsParsed === 'object') {
      const keys = Object.keys(log.detailsParsed);
      if (keys.length > 0) {
        const firstFew = keys.slice(0, 3).map((k) => `${k}: ${log.detailsParsed[k]}`).join(', ');
        return firstFew;
      }
    }
    return log.details || log.entityType;
  };

  return (
    <div className="space-y-4">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white px-4 py-3.5 rounded-xl border border-slate-200/80 border-t-2 border-t-blue-600 shadow-2xs">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
            <Activity className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight truncate">
                {t.dashboard.title}
              </h1>
              <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[11px] font-semibold border border-blue-200/60 shrink-0">
                {isRtl ? 'العمليات الحية' : 'Live Operations'}
              </span>
            </div>
            <p className="text-xs text-slate-500 truncate">
              {t.dashboard.subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={fetchDashboard}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>{isLoading ? t.common.loading : t.common.refresh}</span>
          </button>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Loading Skeleton */}
      {isLoading && !data ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center flex flex-col items-center justify-center gap-3 text-slate-400">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          <span className="text-sm font-medium">{t.common.loading}</span>
        </div>
      ) : data ? (
        <>
          {/* Live KPI Summary Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Card 1: Active Clients */}
            <Link
              to="/clients"
              className="bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-2xs hover:shadow-sm hover:border-indigo-300 transition-all group flex flex-col justify-between"
            >
              <div className="flex items-start justify-between">
                <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Users className="w-4 h-4" />
                </div>
                <span className="text-slate-400 group-hover:text-indigo-600 transition-colors">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-2.5">
                <span className="text-2xl font-extrabold text-slate-900 font-mono tracking-tight" dir="ltr">
                  {data.counts.activeClients}
                </span>
                <span className="text-xs font-semibold text-slate-500 block mt-0.5">
                  {t.dashboard.kpi.activeClients}
                </span>
              </div>
            </Link>

            {/* Card 2: Saved Passwords & Logins */}
            <Link
              to="/clients"
              className="bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-2xs hover:shadow-sm hover:border-amber-300 transition-all group flex flex-col justify-between"
            >
              <div className="flex items-start justify-between">
                <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <KeyRound className="w-4 h-4" />
                </div>
                <span className="text-slate-400 group-hover:text-amber-600 transition-colors">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-2.5">
                <span className="text-2xl font-extrabold text-slate-900 font-mono tracking-tight" dir="ltr">
                  {data.counts.storedCredentials}
                </span>
                <span className="text-xs font-semibold text-slate-500 block mt-0.5">
                  {t.dashboard.kpi.storedCredentials}
                </span>
              </div>
            </Link>

            {/* Card 3: Approved Checklists */}
            <Link
              to="/checklists"
              className="bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-2xs hover:shadow-sm hover:border-emerald-300 transition-all group flex flex-col justify-between"
            >
              <div className="flex items-start justify-between">
                <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <CheckSquare className="w-4 h-4" />
                </div>
                <span className="text-slate-400 group-hover:text-emerald-600 transition-colors">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-2.5">
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-extrabold text-slate-900 font-mono tracking-tight" dir="ltr">
                    {data.counts.approvedChecklists}
                  </span>
                  {data.counts.pendingApprovalChecklists > 0 && (
                    <span className="text-[11px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                      {data.counts.pendingApprovalChecklists} {t.dashboard.kpi.pendingApprovals}
                    </span>
                  )}
                </div>
                <span className="text-xs font-semibold text-slate-500 block mt-0.5">
                  {t.dashboard.kpi.approvedChecklists}
                </span>
              </div>
            </Link>

            {/* Card 4: Checklist Executions (Active & Completed) */}
            <Link
              to="/checklists"
              className="bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-2xs hover:shadow-sm hover:border-emerald-300 transition-all group flex flex-col justify-between"
            >
              <div className="flex items-start justify-between">
                <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <PlayCircle className="w-4 h-4" />
                </div>
                <span className="text-slate-400 group-hover:text-emerald-600 transition-colors">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-2.5">
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-extrabold text-slate-900 font-mono tracking-tight" dir="ltr">
                    {data.counts.inProgressExecutions}
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    / {data.counts.completedExecutions} {t.dashboard.kpi.completedExecutions}
                  </span>
                </div>
                <span className="text-xs font-semibold text-slate-500 block mt-0.5">
                  {t.dashboard.kpi.activeExecutions}
                </span>
              </div>
            </Link>

            {/* Card 5: Knowledge Articles */}
            <Link
              to="/knowledge-center"
              className="bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-2xs hover:shadow-sm hover:border-violet-300 transition-all group flex flex-col justify-between"
            >
              <div className="flex items-start justify-between">
                <div className="w-9 h-9 rounded-lg bg-violet-50 text-violet-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <BookOpen className="w-4 h-4" />
                </div>
                <span className="text-slate-400 group-hover:text-violet-600 transition-colors">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-2.5">
                <span className="text-2xl font-extrabold text-slate-900 font-mono tracking-tight" dir="ltr">
                  {data.counts.knowledgeArticles}
                </span>
                <span className="text-xs font-semibold text-slate-500 block mt-0.5">
                  {t.dashboard.kpi.knowledgeArticles}
                </span>
              </div>
            </Link>

            {/* Card 6: Troubleshooting KB */}
            <Link
              to="/knowledge-center"
              className="bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-2xs hover:shadow-sm hover:border-violet-300 transition-all group flex flex-col justify-between"
            >
              <div className="flex items-start justify-between">
                <div className="w-9 h-9 rounded-lg bg-violet-50 text-violet-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <HelpCircle className="w-4 h-4" />
                </div>
                <span className="text-slate-400 group-hover:text-violet-600 transition-colors">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-2.5">
                <span className="text-2xl font-extrabold text-slate-900 font-mono tracking-tight" dir="ltr">
                  {data.counts.troubleshootingIssues}
                </span>
                <span className="text-xs font-semibold text-slate-500 block mt-0.5">
                  {t.dashboard.kpi.troubleshootingIssues}
                </span>
              </div>
            </Link>

            {/* Card 7: Software & Tools */}
            <Link
              to="/software-tools"
              className="bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-2xs hover:shadow-sm hover:border-sky-300 transition-all group flex flex-col justify-between"
            >
              <div className="flex items-start justify-between">
                <div className="w-9 h-9 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Wrench className="w-4 h-4" />
                </div>
                <span className="text-slate-400 group-hover:text-sky-600 transition-colors">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-2.5">
                <span className="text-2xl font-extrabold text-slate-900 font-mono tracking-tight" dir="ltr">
                  {data.counts.softwareTools}
                </span>
                <span className="text-xs font-semibold text-slate-500 block mt-0.5">
                  {t.dashboard.kpi.softwareTools}
                </span>
              </div>
            </Link>

            {/* Card 8: SQL Scripts */}
            <Link
              to="/sql-scripts"
              className="bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-2xs hover:shadow-sm hover:border-rose-300 transition-all group flex flex-col justify-between"
            >
              <div className="flex items-start justify-between">
                <div className="w-9 h-9 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Database className="w-4 h-4" />
                </div>
                <span className="text-slate-400 group-hover:text-rose-600 transition-colors">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-2.5">
                <span className="text-2xl font-extrabold text-slate-900 font-mono tracking-tight" dir="ltr">
                  {data.counts.sqlSnippets}
                </span>
                <span className="text-xs font-semibold text-slate-500 block mt-0.5">
                  {t.dashboard.kpi.sqlSnippets}
                </span>
              </div>
            </Link>
          </div>

          {/* Recent Activity Feed */}
          <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-2xs space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-blue-600" />
                  <span>{t.dashboard.recentActivity}</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {t.dashboard.recentActivitySubtitle}
                </p>
              </div>

              <Link
                to="/settings"
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 self-start sm:self-auto transition-colors"
              >
                <span>{t.dashboard.viewAllLogs}</span>
                <ChevronRight className={`w-3.5 h-3.5 ${isRtl ? 'rotate-180' : ''}`} />
              </Link>
            </div>

            {data.recentAuditLogs.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">
                {t.dashboard.noActivity}
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {data.recentAuditLogs.map((log) => {
                  const actorName = log.user
                    ? isRtl
                      ? log.user.fullNameAr || log.user.fullNameEn
                      : log.user.fullNameEn || log.user.fullNameAr
                    : 'System Service';

                  return (
                    <div
                      key={log.id}
                      className="py-3.5 first:pt-0 last:pb-0 flex flex-col md:flex-row md:items-center justify-between gap-2 hover:bg-slate-50/50 rounded-xl px-2.5 transition-colors"
                    >
                      <div className="flex items-start md:items-center gap-3 min-w-0">
                        {/* Action Badge */}
                        <span
                          className={`inline-flex shrink-0 items-center rounded-md px-2.5 py-1 text-[11px] font-mono font-bold uppercase tracking-wider ${getActionBadgeClass(
                            log.action
                          )}`}
                        >
                          {log.action}
                        </span>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-bold text-slate-900 truncate">
                              {actorName}
                            </span>

                            {log.user?.role && (
                              <span className="text-[10px] text-slate-400 font-medium">
                                ({log.user.role})
                              </span>
                            )}

                            {log.client && (
                              <Link
                                to={`/clients/${log.client.id}`}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-50 hover:bg-blue-100 text-blue-700 text-[10px] font-mono font-bold border border-blue-200 transition-colors"
                              >
                                <span dir="ltr">{log.client.code}</span>
                                <ExternalLink className="w-2.5 h-2.5" />
                              </Link>
                            )}

                            <span className="text-[11px] text-slate-400 font-mono">
                              [{log.entityType}]
                            </span>
                          </div>

                          <p className="text-xs text-slate-600 truncate mt-0.5 max-w-xl font-mono">
                            {getDetailsSummary(log)}
                          </p>
                        </div>
                      </div>

                      {/* Timestamp & IP */}
                      <div className="flex items-center gap-2 text-slate-400 text-xs shrink-0 self-end md:self-auto font-mono">
                        {log.ipAddress && (
                          <span dir="ltr" className="text-[11px] bg-slate-100 px-1.5 py-0.5 rounded text-slate-500">
                            {log.ipAddress}
                          </span>
                        )}
                        <span className="text-[11px] font-sans font-medium text-slate-500">
                          {formatTimeAgo(log.createdAt)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      ) : null}
    </div>
  );
};

export default DashboardPage;
