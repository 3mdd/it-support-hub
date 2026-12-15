import React, { useState, useEffect, useCallback } from 'react';
import {
  Wrench,
  Search,
  Plus,
  Copy,
  Check,
  Edit2,
  Trash2,
  AlertCircle,
  Loader2,
  X,
  ExternalLink,
  Server,
  FileCode,
  Tag,
  Building,
  RefreshCw,
  Info,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { copyToClipboard } from '../utils/clipboard';

export interface SoftwareItem {
  id: string;
  name: string;
  version: string | null;
  category: string;
  vendor: string | null;
  downloadLocation: string | null;
  installNotes: string | null;
  purpose: string | null;
  createdAt: string;
  updatedAt: string;
}

export const SoftwareToolsPage: React.FC = () => {
  const { t, isRtl } = useLanguage();
  const { user } = useAuth();
  const canEdit = user?.role !== 'READ_ONLY';

  const [softwareList, setSoftwareList] = useState<SoftwareItem[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Detail Modal
  const [viewingItem, setViewingItem] = useState<SoftwareItem | null>(null);

  // Form Modal (Add / Edit)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<SoftwareItem | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    category: '',
    version: '',
    vendor: '',
    downloadLocation: '',
    purpose: '',
    installNotes: '',
  });

  const fetchCategories = useCallback(async () => {
    try {
      const res = await fetch('/api/knowledge/software/categories', { credentials: 'include' });
      const json = await res.json();
      if (json.success && json.data) {
        setCategories(json.data);
      }
    } catch (err) {
      console.error('Error fetching software categories:', err);
    }
  }, []);

  const fetchSoftware = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.append('q', searchQuery.trim());
      if (selectedCategory) params.append('category', selectedCategory);

      const res = await fetch(`/api/knowledge/software?${params.toString()}`, { credentials: 'include' });
      const json = await res.json();
      if (json.success && json.data) {
        setSoftwareList(json.data);
      } else {
        setError(json.message || 'Failed to fetch software tools.');
      }
    } catch (err: any) {
      console.error('Error fetching software list:', err);
      setError(err.message || 'Network error fetching software.');
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery, selectedCategory]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchSoftware();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchSoftware]);

  const handleCopy = (id: string, text: string) => {
   copyToClipboard(text);
    setCopiedId(id);
    setTimeout(() => {
      setCopiedId((curr) => (curr === id ? null : curr));
    }, 2000);
  };

  const handleOpenAdd = () => {
    setEditingItem(null);
    setFormData({
      name: '',
      category: categories[0] || 'Utility',
      version: '',
      vendor: '',
      downloadLocation: '',
      purpose: '',
      installNotes: '',
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: SoftwareItem) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      category: item.category,
      version: item.version || '',
      vendor: item.vendor || '',
      downloadLocation: item.downloadLocation || '',
      purpose: item.purpose || '',
      installNotes: item.installNotes || '',
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.category.trim()) {
      setFormError(isRtl ? 'يرجى إدخال اسم البرنامج والفئة' : 'Please provide software name and category.');
      return;
    }

    setIsSaving(true);
    setFormError(null);

    const payload = {
      name: formData.name.trim(),
      category: formData.category.trim(),
      version: formData.version.trim() || null,
      vendor: formData.vendor.trim() || null,
      downloadLocation: formData.downloadLocation.trim() || null,
      purpose: formData.purpose.trim() || null,
      installNotes: formData.installNotes.trim() || null,
    };

    try {
      const url = editingItem
        ? `/api/knowledge/software/${editingItem.id}`
        : '/api/knowledge/software';
      const method = editingItem ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Failed to save software item.');
      }

      setIsModalOpen(false);
      await fetchSoftware();
      await fetchCategories();
      if (viewingItem && editingItem && viewingItem.id === editingItem.id) {
        setViewingItem(json.data);
      }
    } catch (err: any) {
      setFormError(err.message || 'Error occurred while saving software.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!canEdit) return;
    if (!window.confirm(t.software.deleteConfirm)) return;

    try {
      const res = await fetch(`/api/knowledge/software/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const json = await res.json();
      if (json.success) {
        setSoftwareList((prev) => prev.filter((item) => item.id !== id));
        if (viewingItem?.id === id) setViewingItem(null);
      } else {
        alert(json.message || 'Failed to delete software item.');
      }
    } catch (err) {
      console.error('Error deleting software item:', err);
    }
  };

  return (
    <div className="space-y-4">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white px-4 py-3.5 rounded-xl border border-slate-200/80 border-t-2 border-t-sky-600 shadow-2xs">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-sky-600 text-white flex items-center justify-center shrink-0 shadow-xs">
            <Wrench className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight truncate">
                {t.software.title}
              </h1>
              <span className="px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 text-[11px] font-semibold border border-sky-200/60 shrink-0">
                {t.software.badgeLabel}
              </span>
            </div>
            <p className="text-xs text-slate-500 truncate">
              {t.software.subtitle}
            </p>
          </div>
        </div>

        {canEdit && (
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer self-start sm:self-auto shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>{t.software.addSoftware}</span>
          </button>
        )}
      </div>

      {/* Filter / Search Bar */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-3 shadow-2xs flex flex-col md:flex-row items-stretch md:items-center gap-2.5">
        <div className="relative flex-1">
          <Search className={`w-4 h-4 absolute top-3 text-slate-400 ${isRtl ? 'right-3.5' : 'left-3.5'}`} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.software.searchPlaceholder}
            className={`w-full py-2 rounded-xl border border-slate-200 text-xs focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 ${
              isRtl ? 'pr-10 pl-3' : 'pl-10 pr-3'
            }`}
          />
        </div>

        <div className="w-full md:w-56">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full py-2 px-3 rounded-xl border border-slate-200 text-xs bg-white text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          >
            <option value="">{t.software.allCategories}</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Software Grid */}
      {isLoading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center flex flex-col items-center justify-center gap-2 text-slate-400">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          <span className="text-xs">{t.common.loading}</span>
        </div>
      ) : softwareList.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center flex flex-col items-center justify-center">
          <div className="w-14 h-14 rounded-2xl bg-cyan-50 text-cyan-600 flex items-center justify-center mb-3">
            <Wrench className="w-7 h-7" />
          </div>
          <h3 className="text-base font-bold text-slate-900">{t.software.empty}</h3>
          <p className="text-xs text-slate-500 max-w-sm mt-1">{t.software.subtitle}</p>
          {canEdit && (
            <button
              onClick={handleOpenAdd}
              className="mt-4 flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{t.software.addSoftware}</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {softwareList.map((item) => {
            const isCopied = copiedId === item.id;
            return (
              <div
                key={item.id}
                onClick={() => setViewingItem(item)}
                className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-2xs hover:shadow-sm hover:border-sky-400 transition-all flex flex-col justify-between gap-3 cursor-pointer group"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors truncate">
                          {item.name}
                        </h3>
                        {item.version && (
                          <span
                            dir="ltr"
                            className="px-2 py-0.5 rounded-md bg-cyan-50 text-cyan-700 text-[10px] font-mono font-bold border border-cyan-200/60"
                          >
                            v{item.version}
                          </span>
                        )}
                      </div>
                      {item.vendor && (
                        <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                          <Building className="w-3 h-3 text-slate-400" />
                          <span>{item.vendor}</span>
                        </p>
                      )}
                    </div>

                    <span className="text-[10px] font-semibold text-slate-500 px-2 py-0.5 rounded-md bg-slate-100 shrink-0">
                      {item.category}
                    </span>
                  </div>

                  {/* Purpose Snippet */}
                  {item.purpose && (
                    <p className="text-xs text-slate-600 line-clamp-2 mt-2 leading-relaxed">
                      {item.purpose}
                    </p>
                  )}

                  {/* Installer / UNC Path Container with Copy */}
                  {item.downloadLocation && (
                    <div className="mt-3 relative" onClick={(e) => e.stopPropagation()}>
                      <div
                        dir="ltr"
                        className="bg-slate-900 text-slate-100 font-mono text-[11px] rounded-xl px-3 py-2 pr-16 select-all overflow-x-auto break-all border border-slate-800"
                      >
                        {item.downloadLocation}
                      </div>

                      <button
                        onClick={() => handleCopy(item.id, item.downloadLocation!)}
                        className={`absolute top-1.5 ${isRtl ? 'left-1.5' : 'right-1.5'} flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold transition-all shadow-xs cursor-pointer ${
                          isCopied
                            ? 'bg-emerald-500 text-white'
                            : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
                        }`}
                        title={t.software.copyInstallerPath}
                      >
                        {isCopied ? <Check className="w-2.5 h-2.5" /> : <Copy className="w-2.5 h-2.5" />}
                        <span>{isCopied ? t.common.copied : 'Copy'}</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Card Footer */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                  <span className="text-[11px]">
                    {item.installNotes ? (
                      <span className="text-blue-600 font-medium flex items-center gap-1">
                        <Info className="w-3 h-3" />
                        <span>Install Notes</span>
                      </span>
                    ) : (
                      '—'
                    )}
                  </span>

                  <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                    {canEdit && (
                      <>
                        <button
                          onClick={() => handleOpenEdit(item)}
                          className="p-1 rounded text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                          title={t.common.edit}
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="p-1 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                          title={t.common.delete}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Detail Modal */}
      {viewingItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
          dir={isRtl ? 'rtl' : 'ltr'}
          onClick={(e) => {
            if (e.target === e.currentTarget) setViewingItem(null);
          }}
        >
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] border border-slate-200 overflow-y-auto flex flex-col">
            <div className="sticky top-0 bg-white border-b border-slate-100 px-6 py-4 flex items-start justify-between gap-4 rounded-t-2xl z-10">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h2 className="text-lg font-bold text-slate-900">{viewingItem.name}</h2>
                  {viewingItem.version && (
                    <span dir="ltr" className="px-2 py-0.5 rounded-md bg-cyan-50 text-cyan-700 text-xs font-mono font-bold border border-cyan-200/60">
                      v{viewingItem.version}
                    </span>
                  )}
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                    {viewingItem.category}
                  </span>
                </div>
                {viewingItem.vendor && (
                  <p className="text-xs text-slate-500">{viewingItem.vendor}</p>
                )}
              </div>

              <div className="flex items-center gap-2">
                {canEdit && (
                  <button
                    onClick={() => {
                      const curr = viewingItem;
                      setViewingItem(null);
                      handleOpenEdit(curr);
                    }}
                    className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 transition-colors"
                    title={t.common.edit}
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => setViewingItem(null)}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-5 text-xs text-slate-700">
              {/* Purpose */}
              {viewingItem.purpose && (
                <div>
                  <h4 className="font-bold text-slate-900 mb-1">{t.software.purpose}</h4>
                  <p className="leading-relaxed text-slate-800 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                    {viewingItem.purpose}
                  </p>
                </div>
              )}

              {/* Installer Path */}
              {viewingItem.downloadLocation && (
                <div>
                  <h4 className="font-bold text-slate-900 mb-1">{t.software.downloadLocation}</h4>
                  <div className="relative">
                    <div
                      dir="ltr"
                      className="bg-slate-900 text-slate-100 font-mono text-xs rounded-xl p-3 pr-20 select-all overflow-x-auto break-all border border-slate-800"
                    >
                      {viewingItem.downloadLocation}
                    </div>
                    <button
                      onClick={() => handleCopy(viewingItem.id, viewingItem.downloadLocation!)}
                      className="absolute top-2 right-2 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold border border-slate-700"
                    >
                      {copiedId === viewingItem.id ? t.common.copied : t.software.copyInstallerPath}
                    </button>
                  </div>
                </div>
              )}

              {/* Install Notes */}
              {viewingItem.installNotes && (
                <div>
                  <h4 className="font-bold text-slate-900 mb-1">{t.software.installNotes}</h4>
                  <div className="whitespace-pre-wrap leading-relaxed text-slate-800 p-3.5 bg-blue-50/50 rounded-xl border border-blue-100 font-mono text-[11px]">
                    {viewingItem.installNotes}
                  </div>
                </div>
              )}
            </div>
          </div>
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
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] border border-slate-200 overflow-y-auto flex flex-col">
            <div className="sticky top-0 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between z-10 rounded-t-2xl">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Wrench className="w-5 h-5 text-blue-600" />
                <span>{editingItem ? t.software.editSoftware : t.software.addSoftware}</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                disabled={isSaving}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              {formError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.software.name} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder={t.software.namePlaceholder}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-hidden focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                />
              </div>

              {/* Category & Version */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.software.category} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    placeholder={t.software.categoryPlaceholder}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-hidden focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.software.version}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={formData.version}
                    onChange={(e) => setFormData({ ...formData, version: e.target.value })}
                    placeholder={t.software.versionPlaceholder}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-mono focus:outline-hidden focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 text-left"
                  />
                </div>
              </div>

              {/* Vendor */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.software.vendor}
                </label>
                <input
                  type="text"
                  value={formData.vendor}
                  onChange={(e) => setFormData({ ...formData, vendor: e.target.value })}
                  placeholder={t.software.vendorPlaceholder}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-hidden focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                />
              </div>

              {/* Download / Installer Path */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.software.downloadLocation}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={formData.downloadLocation}
                  onChange={(e) => setFormData({ ...formData, downloadLocation: e.target.value })}
                  placeholder={t.software.downloadLocationPlaceholder}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-mono focus:outline-hidden focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 text-left"
                />
              </div>

              {/* Purpose */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.software.purpose}
                </label>
                <textarea
                  rows={2}
                  value={formData.purpose}
                  onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                  placeholder={t.software.purposePlaceholder}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-hidden focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 resize-none"
                />
              </div>

              {/* Install Notes */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.software.installNotes}
                </label>
                <textarea
                  rows={3}
                  value={formData.installNotes}
                  onChange={(e) => setFormData({ ...formData, installNotes: e.target.value })}
                  placeholder={t.software.installNotesPlaceholder}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-mono focus:outline-hidden focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 resize-y"
                />
              </div>

              {/* Buttons */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  disabled={isSaving}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-xs disabled:opacity-50"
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

export default SoftwareToolsPage;
