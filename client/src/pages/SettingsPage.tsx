import React, { useState, useEffect, useCallback } from 'react';
import {
  Settings,
  ShieldCheck,
  Users,
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  Eye,
  Plus,
  Edit2,
  Lock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Loader2,
  X,
  ExternalLink,
  RefreshCw,
  UserCheck,
  ShieldAlert,
  Calendar,
  Key,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

interface AuditLogItem {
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
}

interface UserAccount {
  id: string;
  username: string;
  email: string;
  fullNameEn: string;
  fullNameAr: string;
  role: 'ADMIN' | 'APPROVER' | 'TECHNICIAN' | 'READ_ONLY';
  preferredLanguage: 'EN' | 'AR';
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  _count: {
    sessions: number;
    auditLogs: number;
    checklistExecutions: number;
    authoredKnowledgeEntries: number;
    dataCollections: number;
  };
}

export const SettingsPage: React.FC = () => {
  const { t, isRtl } = useLanguage();
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  // Active Tab
  const [activeTab, setActiveTab] = useState<'auditLogs' | 'userManagement'>('auditLogs');

  // ==========================================
  // AUDIT LOGS STATE
  // ==========================================
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [auditTotal, setAuditTotal] = useState(0);
  const [auditPage, setAuditPage] = useState(1);
  const [auditTotalPages, setAuditTotalPages] = useState(1);
  const [auditSearch, setAuditSearch] = useState('');
  const [auditActionFilter, setAuditActionFilter] = useState('');
  const [auditEntityFilter, setAuditEntityFilter] = useState('');
  const [isAuditLoading, setIsAuditLoading] = useState(false);
  const [auditError, setAuditError] = useState<string | null>(null);

  // Expanded Log Details Modal
  const [inspectingLog, setInspectingLog] = useState<AuditLogItem | null>(null);

  // ==========================================
  // USER MANAGEMENT STATE
  // ==========================================
  const [usersList, setUsersList] = useState<UserAccount[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [isUsersLoading, setIsUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState<string | null>(null);

  // User Form Modal (Add / Edit)
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserAccount | null>(null);
  const [isSavingUser, setIsSavingUser] = useState(false);
  const [userFormError, setUserFormError] = useState<string | null>(null);

  const [userFormData, setUserFormData] = useState({
    username: '',
    email: '',
    password: '',
    fullNameEn: '',
    fullNameAr: '',
    role: 'TECHNICIAN' as 'ADMIN' | 'APPROVER' | 'TECHNICIAN' | 'READ_ONLY',
    preferredLanguage: 'EN' as 'EN' | 'AR',
    isActive: true,
  });

  // Fetch Audit Logs
  const fetchAuditLogs = useCallback(async () => {
    setIsAuditLoading(true);
    setAuditError(null);
    try {
      const params = new URLSearchParams();
      params.append('page', String(auditPage));
      params.append('limit', '20');
      if (auditSearch.trim()) params.append('q', auditSearch.trim());
      if (auditActionFilter.trim()) params.append('action', auditActionFilter.trim());
      if (auditEntityFilter.trim()) params.append('entityType', auditEntityFilter.trim());

      const res = await fetch(`/api/audit-logs?${params.toString()}`, { credentials: 'include' });
      const json = await res.json();
      if (json.success && json.data) {
        setAuditLogs(json.data.logs || []);
        setAuditTotal(json.data.pagination.total);
        setAuditTotalPages(json.data.pagination.totalPages);
      } else {
        setAuditError(json.message || 'Failed to fetch audit logs.');
      }
    } catch (err: any) {
      console.error('Error fetching audit logs:', err);
      setAuditError(err.message || 'Network error fetching audit logs.');
    } finally {
      setIsAuditLoading(false);
    }
  }, [auditPage, auditSearch, auditActionFilter, auditEntityFilter]);

  // Fetch Users List (Admin Only)
  const fetchUsers = useCallback(async () => {
    if (!isAdmin) return;
    setIsUsersLoading(true);
    setUsersError(null);
    try {
      const params = new URLSearchParams();
      if (userSearch.trim()) params.append('q', userSearch.trim());

      const res = await fetch(`/api/admin/users?${params.toString()}`, { credentials: 'include' });
      const json = await res.json();
      if (json.success && json.data) {
        setUsersList(json.data);
      } else {
        setUsersError(json.message || 'Failed to fetch users list.');
      }
    } catch (err: any) {
      console.error('Error fetching users:', err);
      setUsersError(err.message || 'Network error fetching users.');
    } finally {
      setIsUsersLoading(false);
    }
  }, [isAdmin, userSearch]);

  useEffect(() => {
    if (activeTab === 'auditLogs') {
      const timer = setTimeout(() => {
        fetchAuditLogs();
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [fetchAuditLogs, activeTab]);

  useEffect(() => {
    if (activeTab === 'userManagement' && isAdmin) {
      const timer = setTimeout(() => {
        fetchUsers();
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [fetchUsers, activeTab, isAdmin]);

  const handleOpenAddUser = () => {
    setEditingUser(null);
    setUserFormData({
      username: '',
      email: '',
      password: '',
      fullNameEn: '',
      fullNameAr: '',
      role: 'TECHNICIAN',
      preferredLanguage: 'EN',
      isActive: true,
    });
    setUserFormError(null);
    setIsUserModalOpen(true);
  };

  const handleOpenEditUser = (acc: UserAccount) => {
    setEditingUser(acc);
    setUserFormData({
      username: acc.username,
      email: acc.email,
      password: '',
      fullNameEn: acc.fullNameEn,
      fullNameAr: acc.fullNameAr,
      role: acc.role,
      preferredLanguage: acc.preferredLanguage,
      isActive: acc.isActive,
    });
    setUserFormError(null);
    setIsUserModalOpen(true);
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setUserFormError(null);

    // Validation
    if (!editingUser && (!userFormData.password || userFormData.password.length < 8)) {
      setUserFormError(isRtl ? 'كلمة المرور يجب أن تكون 8 أحرف على الأقل' : 'Password must be at least 8 characters.');
      return;
    }

    setIsSavingUser(true);
    try {
      const url = editingUser ? `/api/admin/users/${editingUser.id}` : '/api/admin/users';
      const method = editingUser ? 'PATCH' : 'POST';

      const payload: any = {
        fullNameEn: userFormData.fullNameEn.trim(),
        fullNameAr: userFormData.fullNameAr.trim(),
        email: userFormData.email.trim(),
        role: userFormData.role,
        preferredLanguage: userFormData.preferredLanguage,
        isActive: userFormData.isActive,
      };

      if (!editingUser) {
        payload.username = userFormData.username.trim();
        payload.password = userFormData.password;
      } else if (userFormData.password.trim()) {
        payload.password = userFormData.password.trim();
      }

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Failed to save user account.');
      }

      setIsUserModalOpen(false);
      await fetchUsers();
    } catch (err: any) {
      setUserFormError(err.message || 'Error occurred while saving user.');
    } finally {
      setIsSavingUser(false);
    }
  };

  const handleToggleUserActive = async (acc: UserAccount) => {
    if (acc.id === user?.id) {
      alert(t.settings.users.selfDeactivationWarning);
      return;
    }

    try {
      const res = await fetch(`/api/admin/users/${acc.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ isActive: !acc.isActive }),
      });
      const json = await res.json();
      if (json.success) {
        setUsersList((prev) =>
          prev.map((item) => (item.id === acc.id ? { ...item, isActive: !acc.isActive } : item))
        );
      } else {
        alert(json.message || 'Failed to toggle user status.');
      }
    } catch (err) {
      console.error('Error toggling user status:', err);
    }
  };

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

  const getRoleBadge = (role: UserAccount['role']) => {
    switch (role) {
      case 'ADMIN':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'APPROVER':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'TECHNICIAN':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'READ_ONLY':
        return 'bg-slate-100 text-slate-600 border-slate-200';
      default:
        return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  return (
    <div className="space-y-4">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white px-4 py-3.5 rounded-xl border border-slate-200/80 border-t-2 border-t-slate-700 shadow-2xs">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-slate-700 text-white flex items-center justify-center shrink-0 shadow-xs">
            <Settings className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight truncate">
                {t.settings.title}
              </h1>
              <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-semibold border border-slate-200 shrink-0">
                {t.settings.badgeLabel}
              </span>
            </div>
            <p className="text-xs text-slate-500 truncate">
              {t.settings.subtitle}
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-2 shadow-2xs flex flex-wrap gap-2">
        <button
          onClick={() => setActiveTab('auditLogs')}
          className={`flex-1 min-w-[160px] py-2.5 px-4 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeTab === 'auditLogs'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>{t.settings.tabAuditLogs}</span>
        </button>

        {isAdmin && (
          <button
            onClick={() => setActiveTab('userManagement')}
            className={`flex-1 min-w-[160px] py-2.5 px-4 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'userManagement'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>{t.settings.tabUsers}</span>
          </button>
        )}
      </div>

      {/* ======================================================================= */}
      {/* TAB 1: AUDIT LOGS */}
      {/* ======================================================================= */}
      {activeTab === 'auditLogs' && (
        <div className="space-y-4">
          {/* Audit Filters */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs flex flex-col md:flex-row items-stretch md:items-center gap-3">
            <div className="relative flex-1">
              <Search className={`w-4 h-4 absolute top-3 text-slate-400 ${isRtl ? 'right-3.5' : 'left-3.5'}`} />
              <input
                type="text"
                value={auditSearch}
                onChange={(e) => {
                  setAuditSearch(e.target.value);
                  setAuditPage(1);
                }}
                placeholder={t.settings.audit.searchPlaceholder}
                className={`w-full py-2 rounded-xl border border-slate-200 text-xs focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 ${
                  isRtl ? 'pr-10 pl-3' : 'pl-10 pr-3'
                }`}
              />
            </div>

            <div className="w-full md:w-52">
              <input
                type="text"
                value={auditActionFilter}
                onChange={(e) => {
                  setAuditActionFilter(e.target.value);
                  setAuditPage(1);
                }}
                placeholder={t.settings.audit.filterAction}
                className="w-full py-2 px-3 rounded-xl border border-slate-200 text-xs focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-mono"
              />
            </div>

            <div className="w-full md:w-44">
              <input
                type="text"
                value={auditEntityFilter}
                onChange={(e) => {
                  setAuditEntityFilter(e.target.value);
                  setAuditPage(1);
                }}
                placeholder={t.settings.audit.filterEntity}
                className="w-full py-2 px-3 rounded-xl border border-slate-200 text-xs focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-mono"
              />
            </div>

            <button
              onClick={fetchAuditLogs}
              disabled={isAuditLoading}
              className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors shrink-0"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${isAuditLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {/* Error Banner */}
          {auditError && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{auditError}</span>
            </div>
          )}

          {/* Audit Logs Table / Feed */}
          {isAuditLoading ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center flex flex-col items-center justify-center gap-2 text-slate-400">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
              <span className="text-xs">{t.common.loading}</span>
            </div>
          ) : auditLogs.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center text-slate-500 text-xs">
              {t.settings.audit.empty}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left rtl:text-right">
                  <thead className="bg-slate-50/75 border-b border-slate-200/80 text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="px-4 py-3">{t.settings.audit.timestamp}</th>
                      <th className="px-4 py-3">{t.settings.audit.actor}</th>
                      <th className="px-4 py-3">{t.settings.audit.action}</th>
                      <th className="px-4 py-3">{t.settings.audit.entity}</th>
                      <th className="px-4 py-3">{t.settings.audit.client}</th>
                      <th className="px-4 py-3">{t.settings.audit.ipAddress}</th>
                      <th className="px-4 py-3 text-center">{t.settings.audit.details}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {auditLogs.map((log) => {
                      const actorName = log.user
                        ? isRtl
                          ? log.user.fullNameAr || log.user.fullNameEn
                          : log.user.fullNameEn || log.user.fullNameAr
                        : 'System Service';

                      return (
                        <tr key={log.id} className="hover:bg-slate-50/60 transition-colors">
                          <td className="px-4 py-3 text-slate-500 whitespace-nowrap font-mono text-[11px]" dir="ltr">
                            {new Date(log.createdAt).toLocaleString()}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="font-semibold text-slate-900">{actorName}</div>
                            {log.user && (
                              <div dir="ltr" className="text-[10px] text-slate-400 font-mono">
                                @{log.user.username}
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider ${getActionBadgeClass(
                                log.action
                              )}`}
                            >
                              {log.action}
                            </span>
                          </td>
                          <td className="px-4 py-3 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                            {log.entityType}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            {log.client ? (
                              <span
                                dir="ltr"
                                className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-mono font-bold text-[10px] border border-blue-200"
                              >
                                {log.client.code}
                              </span>
                            ) : (
                              <span className="text-slate-400">—</span>
                            )}
                          </td>
                          <td className="px-4 py-3 font-mono text-[11px] text-slate-500 whitespace-nowrap" dir="ltr">
                            {log.ipAddress || '—'}
                          </td>
                          <td className="px-4 py-3 text-center whitespace-nowrap">
                            <button
                              onClick={() => setInspectingLog(log)}
                              className="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 text-[11px] font-semibold transition-colors"
                            >
                              <Eye className="w-3.5 h-3.5 inline-block mr-1" />
                              <span>{t.common.viewDetails}</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Pagination controls */}
              <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>
                  {t.settings.audit.pageOf
                    .replace('{page}', String(auditPage))
                    .replace('{totalPages}', String(auditTotalPages))
                    .replace('{total}', String(auditTotal))}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setAuditPage((p) => Math.max(1, p - 1))}
                    disabled={auditPage <= 1}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-colors"
                  >
                    <ChevronLeft className={`w-3.5 h-3.5 ${isRtl ? 'rotate-180' : ''}`} />
                    <span>{t.settings.audit.previous}</span>
                  </button>

                  <button
                    onClick={() => setAuditPage((p) => Math.min(auditTotalPages, p + 1))}
                    disabled={auditPage >= auditTotalPages}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-colors"
                  >
                    <span>{t.settings.audit.next}</span>
                    <ChevronRight className={`w-3.5 h-3.5 ${isRtl ? 'rotate-180' : ''}`} />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ======================================================================= */}
      {/* TAB 2: USER MANAGEMENT (ADMIN ONLY) */}
      {/* ======================================================================= */}
      {activeTab === 'userManagement' && isAdmin && (
        <div className="space-y-4">
          {/* Header & Controls */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className={`w-4 h-4 absolute top-3 text-slate-400 ${isRtl ? 'right-3.5' : 'left-3.5'}`} />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder={t.settings.users.searchPlaceholder}
                className={`w-full py-2 rounded-xl border border-slate-200 text-xs focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 ${
                  isRtl ? 'pr-10 pl-3' : 'pl-10 pr-3'
                }`}
              />
            </div>

            <button
              onClick={handleOpenAddUser}
              className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>{t.settings.users.addUser}</span>
            </button>
          </div>

          {/* Error Banner */}
          {usersError && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{usersError}</span>
            </div>
          )}

          {/* Users Table */}
          {isUsersLoading ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center flex flex-col items-center justify-center gap-2 text-slate-400">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
              <span className="text-xs">{t.common.loading}</span>
            </div>
          ) : usersList.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center text-slate-500 text-xs">
              {t.settings.users.empty}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left rtl:text-right">
                  <thead className="bg-slate-50/75 border-b border-slate-200/80 text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="px-3 py-2.5">{t.settings.users.username}</th>
                      <th className="px-3 py-2.5">{t.settings.users.fullNameEnAr}</th>
                      <th className="px-3 py-2.5">{t.settings.users.email}</th>
                      <th className="px-3 py-2.5">{t.settings.users.role}</th>
                      <th className="px-3 py-2.5">{t.settings.users.status}</th>
                      <th className="px-3 py-2.5">{t.settings.users.metrics}</th>
                      <th className="px-3 py-2.5 text-center">{t.common.actions}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {usersList.map((acc) => (
                      <tr key={acc.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span dir="ltr" className="font-mono font-bold text-slate-900">
                            {acc.username}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="font-semibold text-slate-800">{acc.fullNameEn}</div>
                          <div className="text-[11px] text-slate-400">{acc.fullNameAr}</div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap font-mono text-[11px] text-slate-600" dir="ltr">
                          {acc.email}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getRoleBadge(
                              acc.role
                            )}`}
                          >
                            {acc.role}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                              acc.isActive
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-slate-100 text-slate-500 border-slate-200'
                            }`}
                          >
                            {acc.isActive ? t.settings.users.active : t.settings.users.inactive}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 whitespace-nowrap text-slate-500 text-[11px]">
                          <div className="flex items-center gap-2 font-mono">
                            <span>{acc._count?.authoredKnowledgeEntries || 0} {t.settings.users.kbCount}</span>
                            <span>•</span>
                            <span>{acc._count?.checklistExecutions || 0} {t.settings.users.runsCount}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-center whitespace-nowrap">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => handleOpenEditUser(acc)}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                              title={t.settings.users.editUser}
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>

                            {acc.id !== user?.id && (
                              <button
                                onClick={() => handleToggleUserActive(acc)}
                                className={`p-1.5 rounded-lg transition-colors ${
                                  acc.isActive
                                    ? 'text-slate-400 hover:text-red-600 hover:bg-red-50'
                                    : 'text-slate-400 hover:text-emerald-600 hover:bg-emerald-50'
                                }`}
                                title={t.settings.users.toggleStatus}
                              >
                                {acc.isActive ? (
                                  <XCircle className="w-3.5 h-3.5" />
                                ) : (
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                )}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Inspect Audit Log Modal */}
      {inspectingLog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
          dir={isRtl ? 'rtl' : 'ltr'}
          onClick={(e) => {
            if (e.target === e.currentTarget) setInspectingLog(null);
          }}
        >
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] border border-slate-200 overflow-y-auto flex flex-col">
            <div className="sticky top-0 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between rounded-t-2xl z-10">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-slate-700" />
                <h3 className="text-base font-bold text-slate-900">{t.settings.audit.detailsTitle}</h3>
              </div>
              <button
                onClick={() => setInspectingLog(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
                <div>
                  <span className="text-slate-400 block text-[11px]">{t.settings.audit.action}</span>
                  <span className="font-mono font-bold text-slate-800">{inspectingLog.action}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">{t.settings.audit.entityTypeId}</span>
                  <span className="font-mono text-slate-800">{inspectingLog.entityType} ({inspectingLog.entityId || '—'})</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">{t.settings.audit.timestampUtc}</span>
                  <span dir="ltr" className="font-mono text-slate-800">{new Date(inspectingLog.createdAt).toISOString()}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">{t.settings.audit.client}</span>
                  <span dir="ltr" className="font-mono font-bold text-blue-700">{inspectingLog.client?.code || t.settings.audit.globalNone}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">{t.settings.audit.actor}</span>
                  <span className="font-semibold text-slate-800">
                    {inspectingLog.user ? inspectingLog.user.username : t.settings.audit.systemActor} ({inspectingLog.user?.role || 'SYSTEM'})
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">{t.settings.audit.ipAddress}</span>
                  <span dir="ltr" className="font-mono text-slate-800">{inspectingLog.ipAddress || '—'}</span>
                </div>
              </div>

              {/* JSON Payload Viewer */}
              <div>
                <h4 className="font-bold text-slate-900 mb-1">{t.settings.audit.payloadDetails}</h4>
                <div dir="ltr" className="bg-slate-950 text-emerald-300 font-mono text-xs p-4 rounded-xl border border-slate-800 overflow-x-auto text-left">
                  <pre>
                    {JSON.stringify(inspectingLog.detailsParsed || inspectingLog.details || {}, null, 2)}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit User Modal */}
      {isUserModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
          dir={isRtl ? 'rtl' : 'ltr'}
          onClick={(e) => {
            if (e.target === e.currentTarget && !isSavingUser) setIsUserModalOpen(false);
          }}
        >
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] border border-slate-200 overflow-y-auto flex flex-col">
            <div className="sticky top-0 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between rounded-t-2xl z-10">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-600" />
                <span>{editingUser ? t.settings.users.editUser : t.settings.users.addUser}</span>
              </h3>
              <button
                onClick={() => setIsUserModalOpen(false)}
                disabled={isSavingUser}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveUser} className="p-6 space-y-4">
              {userFormError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{userFormError}</span>
                </div>
              )}

              {/* Username (Locked on edit) */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.settings.users.username} {!editingUser && <span className="text-red-500">*</span>}
                </label>
                <input
                  type="text"
                  required={!editingUser}
                  disabled={Boolean(editingUser)}
                  dir="ltr"
                  value={userFormData.username}
                  onChange={(e) => setUserFormData({ ...userFormData, username: e.target.value })}
                  placeholder={t.settings.users.usernamePlaceholder}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-mono disabled:bg-slate-100 disabled:text-slate-500 text-left focus:outline-hidden focus:ring-2 focus:ring-slate-500/20 focus:border-slate-500"
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.settings.users.email} <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  dir="ltr"
                  value={userFormData.email}
                  onChange={(e) => setUserFormData({ ...userFormData, email: e.target.value })}
                  placeholder={t.settings.users.emailPlaceholder}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-mono text-left focus:outline-hidden focus:ring-2 focus:ring-slate-500/20 focus:border-slate-500"
                />
              </div>

              {/* Full Name EN & AR */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.settings.users.fullNameEn} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={userFormData.fullNameEn}
                    onChange={(e) => setUserFormData({ ...userFormData, fullNameEn: e.target.value })}
                    placeholder={t.settings.users.fullNameEnPlaceholder}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-hidden focus:ring-2 focus:ring-slate-500/20 focus:border-slate-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.settings.users.fullNameAr} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={userFormData.fullNameAr}
                    onChange={(e) => setUserFormData({ ...userFormData, fullNameAr: e.target.value })}
                    placeholder={t.settings.users.fullNameArPlaceholder}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-hidden focus:ring-2 focus:ring-slate-500/20 focus:border-slate-500"
                  />
                </div>
              </div>

              {/* Role & Language */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.settings.users.role} <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={userFormData.role}
                    disabled={editingUser?.id === user?.id}
                    onChange={(e) => setUserFormData({ ...userFormData, role: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white disabled:bg-slate-100 focus:outline-hidden focus:ring-2 focus:ring-slate-500/20 focus:border-slate-500"
                  >
                    <option value="TECHNICIAN">{t.settings.users.roleOptions.TECHNICIAN}</option>
                    <option value="APPROVER">{t.settings.users.roleOptions.APPROVER}</option>
                    <option value="ADMIN">{t.settings.users.roleOptions.ADMIN}</option>
                    <option value="READ_ONLY">{t.settings.users.roleOptions.READ_ONLY}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.settings.users.preferredLanguage}
                  </label>
                  <select
                    value={userFormData.preferredLanguage}
                    onChange={(e) => setUserFormData({ ...userFormData, preferredLanguage: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-hidden focus:ring-2 focus:ring-slate-500/20 focus:border-slate-500"
                  >
                    <option value="EN">English (EN)</option>
                    <option value="AR">العربية (AR)</option>
                  </select>
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {editingUser ? t.settings.users.newPasswordOptional : t.settings.users.password}{' '}
                  {!editingUser && <span className="text-red-500">*</span>}
                </label>
                <input
                  type="password"
                  required={!editingUser}
                  value={userFormData.password}
                  onChange={(e) => setUserFormData({ ...userFormData, password: e.target.value })}
                  placeholder={t.settings.users.passwordPlaceholder}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-mono focus:outline-hidden focus:ring-2 focus:ring-slate-500/20 focus:border-slate-500"
                />
              </div>

              {/* Active Checkbox */}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="userIsActive"
                  disabled={editingUser?.id === user?.id}
                  checked={userFormData.isActive}
                  onChange={(e) => setUserFormData({ ...userFormData, isActive: e.target.checked })}
                  className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300 cursor-pointer disabled:opacity-50"
                />
                <label htmlFor="userIsActive" className="text-xs font-medium text-slate-700 cursor-pointer">
                  {t.settings.users.active}
                </label>
              </div>

              {/* Buttons */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsUserModalOpen(false)}
                  disabled={isSavingUser}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  disabled={isSavingUser}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-xs disabled:opacity-50"
                >
                  {isSavingUser ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                  <span>{isSavingUser ? t.common.saving : t.common.save}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SettingsPage;
