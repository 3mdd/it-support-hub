import React, { useState, useEffect, useCallback } from 'react';
import {
  FolderGit2,
  Plus,
  Copy,
  Check,
  Edit2,
  Trash2,
  Loader2,
  AlertCircle,
  ExternalLink,
  ShieldAlert,
  Server,
  User,
  X,
  RefreshCw,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { copyToClipboard } from '../../utils/clipboard';

export interface ClientNetworkPath {
  id: string;
  clientId: string;
  title: string;
  path: string;
  description: string | null;
  pathType: string | null;
  username: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface ClientNetworkPathsTabProps {
  clientId: string;
  onCountChange?: (count: number) => void;
}

export const ClientNetworkPathsTab: React.FC<ClientNetworkPathsTabProps> = ({
  clientId,
  onCountChange,
}) => {
  const { t, isRtl } = useLanguage();
  const { user } = useAuth();
  const canEdit = user?.role !== 'READ_ONLY';

  const [paths, setPaths] = useState<ClientNetworkPath[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPath, setEditingPath] = useState<ClientNetworkPath | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    path: '',
    pathType: 'UNC',
    username: '',
    description: '',
    isActive: true,
  });

  const fetchPaths = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/clients/${clientId}/network-paths?includeInactive=true`, {
        credentials: 'include',
      });
      const json = await res.json();
      if (json.success && json.data) {
        const fetchedPaths: ClientNetworkPath[] = json.data.paths || [];
        setPaths(fetchedPaths);
        onCountChange?.(fetchedPaths.length);
      } else {
        setError(json.message || 'Failed to load network paths.');
      }
    } catch (err: any) {
      console.error('Error fetching network paths:', err);
      setError(err.message || 'Network error fetching paths.');
    } finally {
      setIsLoading(false);
    }
  }, [clientId, onCountChange]);

  useEffect(() => {
    fetchPaths();
  }, [fetchPaths]);

  const handleCopy = (id: string, text: string) => {
    copyToClipboard(text);
    setCopiedId(id);
    setTimeout(() => {
      setCopiedId((curr) => (curr === id ? null : curr));
    }, 2000);
  };

  const handleOpenAdd = () => {
    setEditingPath(null);
    setFormData({
      title: '',
      path: '',
      pathType: 'UNC',
      username: '',
      description: '',
      isActive: true,
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (p: ClientNetworkPath) => {
    setEditingPath(p);
    setFormData({
      title: p.title,
      path: p.path,
      pathType: p.pathType || 'UNC',
      username: p.username || '',
      description: p.description || '',
      isActive: p.isActive,
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.path.trim()) {
      setFormError(t.networkPaths.validationError);
      return;
    }

    setIsSaving(true);
    setFormError(null);
    try {
      const url = editingPath
        ? `/api/network-paths/${editingPath.id}`
        : `/api/clients/${clientId}/network-paths`;
      const method = editingPath ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          title: formData.title.trim(),
          path: formData.path.trim(),
          pathType: formData.pathType.trim() || 'UNC',
          username: formData.username.trim() || null,
          description: formData.description.trim() || null,
          isActive: formData.isActive,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Failed to save network path.');
      }

      setIsModalOpen(false);
      await fetchPaths();
    } catch (err: any) {
      setFormError(err.message || 'Error occurred while saving.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleActive = async (p: ClientNetworkPath) => {
    if (!canEdit) return;
    try {
      const res = await fetch(`/api/network-paths/${p.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ isActive: !p.isActive }),
      });
      const json = await res.json();
      if (json.success) {
        setPaths((prev) =>
          prev.map((item) => (item.id === p.id ? { ...item, isActive: !p.isActive } : item))
        );
      }
    } catch (err) {
      console.error('Error toggling path status:', err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!canEdit) return;
    if (!window.confirm(t.networkPaths.deleteConfirm)) return;

    try {
      const res = await fetch(`/api/network-paths/${id}?permanent=true`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const json = await res.json();
      if (json.success) {
        setPaths((prev) => prev.filter((p) => p.id !== id));
        onCountChange?.(paths.length - 1);
      } else {
        alert(json.message || 'Failed to delete network path.');
      }
    } catch (err) {
      console.error('Error deleting network path:', err);
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Header / Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div>
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <FolderGit2 className="w-4 h-4 text-blue-600" />
            <span>{t.networkPaths.title}</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">{t.networkPaths.subtitle}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={fetchPaths}
            disabled={isLoading}
            className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
            title={t.common.loading}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          </button>

          {canEdit && (
            <button
              onClick={handleOpenAdd}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.networkPaths.addPath}</span>
            </button>
          )}
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Loading Skeleton */}
      {isLoading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center flex flex-col items-center justify-center gap-2 text-slate-400">
          <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
          <span className="text-xs">{t.common.loading}</span>
        </div>
      ) : paths.length === 0 ? (
        /* Empty State */
        <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center flex flex-col items-center justify-center">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
            <FolderGit2 className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-800">{t.networkPaths.empty}</h3>
          <p className="text-xs text-slate-500 max-w-sm mt-1">{t.networkPaths.subtitle}</p>
          {canEdit && (
            <button
              onClick={handleOpenAdd}
              className="mt-4 flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.networkPaths.addPath}</span>
            </button>
          )}
        </div>
      ) : (
        /* Paths Grid / Cards */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {paths.map((p) => {
            const isCopied = copiedId === p.id;
            return (
              <div
                key={p.id}
                className={`bg-white rounded-2xl border transition-shadow p-5 flex flex-col justify-between gap-3 shadow-2xs hover:shadow-sm ${
                  p.isActive ? 'border-slate-200/90' : 'border-slate-200/50 bg-slate-50/50 opacity-80'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-slate-900 truncate">{p.title}</h3>
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-semibold tracking-wider font-mono uppercase">
                          {p.pathType || 'UNC'}
                        </span>
                      </div>
                      {p.username && (
                        <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-0.5">
                          <User className="w-3 h-3 text-slate-400" />
                          <span dir="ltr" className="font-mono">{p.username}</span>
                        </div>
                      )}
                    </div>

                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0 ${
                        p.isActive
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-slate-100 text-slate-500 border-slate-200'
                      }`}
                    >
                      {p.isActive ? t.common.active : t.common.inactive}
                    </span>
                  </div>

                  {/* Network UNC Path Container - Strictly dir="ltr" */}
                  <div className="mt-3 relative group">
                    <div
                      dir="ltr"
                      className="bg-slate-900 text-slate-100 font-mono text-xs rounded-xl px-3.5 py-2.5 pr-20 select-all overflow-x-auto break-all tracking-tight border border-slate-800"
                    >
                      {p.path}
                    </div>

                    <button
                      onClick={() => handleCopy(p.id, p.path)}
                      className={`absolute top-2 ${isRtl ? 'left-2' : 'right-2'} flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all shadow-xs cursor-pointer ${
                        isCopied
                          ? 'bg-emerald-500 text-white'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                      }`}
                      title={t.common.copyPath}
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3 h-3" />
                          <span>{t.common.copied}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>{t.common.copyPath}</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Description / Instructions */}
                  {p.description && (
                    <p className="text-xs text-slate-600 mt-2.5 leading-relaxed bg-slate-50/70 p-2.5 rounded-xl border border-slate-100">
                      {p.description}
                    </p>
                  )}
                </div>

                {/* Footer Controls */}
                {canEdit && (
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                    <button
                      onClick={() => handleToggleActive(p)}
                      className="text-slate-500 hover:text-slate-800 text-[11px] font-medium transition-colors"
                    >
                      {p.isActive ? t.networkPaths.deactivate : t.networkPaths.activate}
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenEdit(p)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                        title={t.common.edit}
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                        title={t.common.delete}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
          dir={isRtl ? 'rtl' : 'ltr'}
          onClick={(e) => {
            if (e.target === e.currentTarget && !isSaving) setIsModalOpen(false);
          }}
        >
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg border border-slate-200 overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <FolderGit2 className="w-4 h-4 text-blue-600" />
                <span>{editingPath ? t.networkPaths.editPath : t.networkPaths.addPath}</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                disabled={isSaving}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              {formError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Title */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.networkPaths.pathTitle} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder={t.networkPaths.pathTitlePlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              {/* UNC Path */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.networkPaths.networkPath} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  dir="ltr"
                  value={formData.path}
                  onChange={(e) => setFormData({ ...formData, path: e.target.value })}
                  placeholder={t.networkPaths.networkPathPlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-left"
                />
              </div>

              {/* Path Type & Username */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.networkPaths.pathType}
                  </label>
                  <select
                    value={formData.pathType}
                    onChange={(e) => setFormData({ ...formData, pathType: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  >
                    <option value="UNC">{t.networkPaths.pathTypes.UNC}</option>
                    <option value="SMB">{t.networkPaths.pathTypes.SMB}</option>
                    <option value="NFS">{t.networkPaths.pathTypes.NFS}</option>
                    <option value="HTTP">{t.networkPaths.pathTypes.HTTP}</option>
                    <option value="FTP">{t.networkPaths.pathTypes.FTP}</option>
                    <option value="LOCAL">{t.networkPaths.pathTypes.LOCAL}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.networkPaths.username}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    placeholder={t.networkPaths.usernamePlaceholder}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-mono focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-left"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.networkPaths.description}
                </label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder={t.networkPaths.descriptionPlaceholder}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none"
                />
              </div>

              {/* Active Toggle */}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="pathIsActive"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300 cursor-pointer"
                />
                <label htmlFor="pathIsActive" className="text-xs font-medium text-slate-700 cursor-pointer">
                  {t.networkPaths.activeStatus}
                </label>
              </div>

              {/* Form Buttons */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  disabled={isSaving}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold transition-colors"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                >
                  {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                  <span>{isSaving ? t.common.saving : t.common.save}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
