import React, { useState, useEffect, useCallback } from 'react';
import {
  BookOpen,
  HelpCircle,
  Search,
  Plus,
  Filter,
  Tag,
  Eye,
  Edit2,
  Trash2,
  User,
  Calendar,
  CheckCircle2,
  Clock,
  AlertCircle,
  Loader2,
  X,
  ExternalLink,
  ChevronRight,
  FileText,
  Server,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

export interface KnowledgeItem {
  id: string;
  entryCode: string;
  entryType: 'GUIDE_ARTICLE' | 'PROBLEM_SOLUTION';
  title: string;
  category: string;
  summary: string | null;
  bodyMarkdown: string | null;
  symptoms: string | null;
  possibleCauses: string | null;
  diagnosticSteps: string | null;
  resolutionSteps: string | null;
  affectedSystem: string | null;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  viewCount: number;
  createdAt: string;
  updatedAt: string;
  author: {
    id: string;
    username: string;
    fullNameEn: string;
    fullNameAr: string;
  } | null;
  reviewedBy: {
    id: string;
    username: string;
    fullNameEn: string;
    fullNameAr: string;
  } | null;
  tags: Array<{
    id: string;
    nameEn: string;
    nameAr: string;
    slug: string;
  }>;
}

export const KnowledgeCenterPage: React.FC = () => {
  const { t, isRtl } = useLanguage();
  const { user } = useAuth();
  const canEdit = user?.role !== 'READ_ONLY';

  // Active Tab: Guides vs Problems
  const [activeTab, setActiveTab] = useState<'GUIDE_ARTICLE' | 'PROBLEM_SOLUTION'>('GUIDE_ARTICLE');

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedTag, setSelectedTag] = useState('');

  // Data & Categories
  const [entries, setEntries] = useState<KnowledgeItem[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Detail Modal
  const [viewingEntry, setViewingEntry] = useState<KnowledgeItem | null>(null);

  // Form Modal (Add / Edit)
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<KnowledgeItem | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    category: '',
    summary: '',
    bodyMarkdown: '',
    symptoms: '',
    possibleCauses: '',
    diagnosticSteps: '',
    resolutionSteps: '',
    affectedSystem: '',
    status: 'PUBLISHED' as 'DRAFT' | 'PUBLISHED' | 'ARCHIVED',
    tagsInput: '',
  });

  // Fetch Categories for active tab
  const fetchCategories = useCallback(async () => {
    try {
      const res = await fetch(`/api/knowledge/categories?type=${activeTab}`, { credentials: 'include' });
      const json = await res.json();
      if (json.success && json.data) {
        setCategories(json.data);
      }
    } catch (err) {
      console.error('Error fetching categories:', err);
    }
  }, [activeTab]);

  // Fetch Entries
  const fetchEntries = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      params.append('type', activeTab);
      if (searchQuery.trim()) params.append('q', searchQuery.trim());
      if (selectedCategory) params.append('category', selectedCategory);
      if (selectedStatus) params.append('status', selectedStatus);
      if (selectedTag) params.append('tag', selectedTag);

      const res = await fetch(`/api/knowledge/entries?${params.toString()}`, { credentials: 'include' });
      const json = await res.json();
      if (json.success && json.data) {
        setEntries(json.data);
      } else {
        setError(json.message || 'Failed to fetch knowledge entries.');
      }
    } catch (err: any) {
      console.error('Error fetching knowledge entries:', err);
      setError(err.message || 'Network error fetching knowledge entries.');
    } finally {
      setIsLoading(false);
    }
  }, [activeTab, searchQuery, selectedCategory, selectedStatus, selectedTag]);

  useEffect(() => {
    fetchCategories();
    setSelectedCategory('');
  }, [fetchCategories]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchEntries();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchEntries]);

  const handleOpenAdd = () => {
    setEditingEntry(null);
    setFormData({
      title: '',
      category: categories[0] || 'General',
      summary: '',
      bodyMarkdown: '',
      symptoms: '',
      possibleCauses: '',
      diagnosticSteps: '',
      resolutionSteps: '',
      affectedSystem: '',
      status: 'PUBLISHED',
      tagsInput: '',
    });
    setFormError(null);
    setIsFormModalOpen(true);
  };

  const handleOpenEdit = (entry: KnowledgeItem) => {
    setEditingEntry(entry);
    setFormData({
      title: entry.title,
      category: entry.category,
      summary: entry.summary || '',
      bodyMarkdown: entry.bodyMarkdown || '',
      symptoms: entry.symptoms || '',
      possibleCauses: entry.possibleCauses || '',
      diagnosticSteps: entry.diagnosticSteps || '',
      resolutionSteps: entry.resolutionSteps || '',
      affectedSystem: entry.affectedSystem || '',
      status: entry.status,
      tagsInput: entry.tags.map((t) => t.nameEn).join(', '),
    });
    setFormError(null);
    setIsFormModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.category.trim()) {
      setFormError(isRtl ? 'يرجى إدخال العنوان والفئة' : 'Title and category are required.');
      return;
    }

    setIsSaving(true);
    setFormError(null);

    const tagsArray = formData.tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    const payload: any = {
      entryType: activeTab,
      title: formData.title.trim(),
      category: formData.category.trim(),
      summary: formData.summary.trim() || null,
      status: formData.status,
      tags: tagsArray,
    };

    if (activeTab === 'GUIDE_ARTICLE') {
      payload.bodyMarkdown = formData.bodyMarkdown.trim() || null;
    } else {
      payload.affectedSystem = formData.affectedSystem.trim() || null;
      payload.symptoms = formData.symptoms.trim() || null;
      payload.possibleCauses = formData.possibleCauses.trim() || null;
      payload.diagnosticSteps = formData.diagnosticSteps.trim() || null;
      payload.resolutionSteps = formData.resolutionSteps.trim() || null;
    }

    try {
      const url = editingEntry
        ? `/api/knowledge/entries/${editingEntry.id}`
        : '/api/knowledge/entries';
      const method = editingEntry ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Failed to save knowledge entry.');
      }

      setIsFormModalOpen(false);
      await fetchEntries();
      await fetchCategories();
      if (viewingEntry && editingEntry && viewingEntry.id === editingEntry.id) {
        setViewingEntry(json.data);
      }
    } catch (err: any) {
      setFormError(err.message || 'Error occurred while saving.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!canEdit) return;
    if (!window.confirm(t.knowledge.deleteConfirm)) return;

    try {
      const res = await fetch(`/api/knowledge/entries/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const json = await res.json();
      if (json.success) {
        setEntries((prev) => prev.filter((e) => e.id !== id));
        if (viewingEntry?.id === id) setViewingEntry(null);
      } else {
        alert(json.message || 'Failed to delete knowledge entry.');
      }
    } catch (err) {
      console.error('Error deleting entry:', err);
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white px-4 py-3.5 rounded-xl border border-slate-200/80 border-t-2 border-t-violet-600 shadow-2xs">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-violet-600 text-white flex items-center justify-center shrink-0 shadow-xs">
            <BookOpen className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight truncate">
                {t.knowledge.title}
              </h1>
              <span className="px-2 py-0.5 rounded-full bg-violet-50 text-violet-700 text-[11px] font-semibold border border-violet-200/60 shrink-0">
                {t.knowledge.badgeLabel}
              </span>
            </div>
            <p className="text-xs text-slate-500 truncate">
              {t.knowledge.subtitle}
            </p>
          </div>
        </div>

        {canEdit && (
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer self-start sm:self-auto shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>{t.knowledge.newEntry}</span>
          </button>
        )}
      </div>

      {/* Tabs Bar: Guides & Articles vs Problems & Solutions */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-1.5 shadow-2xs flex flex-wrap gap-1.5">
        <button
          onClick={() => {
            setActiveTab('GUIDE_ARTICLE');
            setSelectedTag('');
          }}
          className={`flex-1 min-w-[160px] py-2 px-3 rounded-lg font-semibold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeTab === 'GUIDE_ARTICLE'
              ? 'bg-violet-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>{t.knowledge.tabGuides}</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('PROBLEM_SOLUTION');
            setSelectedTag('');
          }}
          className={`flex-1 min-w-[160px] py-2 px-3 rounded-lg font-semibold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeTab === 'PROBLEM_SOLUTION'
              ? 'bg-violet-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <HelpCircle className="w-4 h-4" />
          <span>{t.knowledge.tabProblems}</span>
        </button>
      </div>

      {/* Filter / Search Bar */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-3 shadow-2xs flex flex-col md:flex-row items-stretch md:items-center gap-2.5">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className={`w-4 h-4 absolute top-3 text-slate-400 ${isRtl ? 'right-3.5' : 'left-3.5'}`} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.knowledge.searchPlaceholder}
            className={`w-full py-2 rounded-xl border border-slate-200 text-xs focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 ${
              isRtl ? 'pr-10 pl-3' : 'pl-10 pr-3'
            }`}
          />
        </div>

        {/* Category Filter */}
        <div className="w-full md:w-52">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full py-2 px-3 rounded-xl border border-slate-200 text-xs bg-white text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          >
            <option value="">{t.knowledge.allCategories}</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {/* Status Filter */}
        <div className="w-full md:w-40">
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full py-2 px-3 rounded-xl border border-slate-200 text-xs bg-white text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          >
            <option value="">{t.knowledge.allStatuses}</option>
            <option value="PUBLISHED">{t.knowledge.published}</option>
            <option value="DRAFT">{t.knowledge.draft}</option>
            <option value="ARCHIVED">{t.knowledge.archived}</option>
          </select>
        </div>

        {/* Reset / Tag active indicator */}
        {selectedTag && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-200 shrink-0">
            <Tag className="w-3.5 h-3.5" />
            <span>#{selectedTag}</span>
            <button
              onClick={() => setSelectedTag('')}
              className="text-blue-500 hover:text-blue-800 ml-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Error Banner */}
      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Entries List */}
      {isLoading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center flex flex-col items-center justify-center gap-2 text-slate-400">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          <span className="text-xs">{t.common.loading}</span>
        </div>
      ) : entries.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center flex flex-col items-center justify-center">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
            {activeTab === 'GUIDE_ARTICLE' ? <BookOpen className="w-7 h-7" /> : <HelpCircle className="w-7 h-7" />}
          </div>
          <h3 className="text-base font-bold text-slate-900">
            {activeTab === 'GUIDE_ARTICLE' ? t.knowledge.emptyGuides : t.knowledge.emptyProblems}
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mt-1">{t.knowledge.subtitle}</p>
          {canEdit && (
            <button
              onClick={handleOpenAdd}
              className="mt-4 flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{t.knowledge.newEntry}</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {entries.map((item) => (
            <div
              key={item.id}
              onClick={() => setViewingEntry(item)}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs hover:shadow-sm hover:border-blue-300 transition-all flex flex-col justify-between gap-4 cursor-pointer group"
            >
              <div>
                {/* Header row: Code & Status */}
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span
                      dir="ltr"
                      className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs font-mono font-bold border border-blue-200/70"
                    >
                      {item.entryCode}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500 px-2 py-0.5 rounded-md bg-slate-100">
                      {item.category}
                    </span>
                  </div>

                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                      item.status === 'PUBLISHED'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : item.status === 'DRAFT'
                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                        : 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}
                  >
                    {item.status === 'PUBLISHED'
                      ? t.knowledge.published
                      : item.status === 'DRAFT'
                      ? t.knowledge.draft
                      : t.knowledge.archived}
                  </span>
                </div>

                {/* Title */}
                <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug">
                  {item.title}
                </h3>

                {/* Summary or Symptoms Snippet */}
                <p className="text-xs text-slate-500 line-clamp-2 mt-1.5 leading-relaxed">
                  {item.summary || item.symptoms || item.bodyMarkdown || '—'}
                </p>

                {/* Affected system if problem */}
                {item.affectedSystem && (
                  <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-slate-600 bg-slate-50 p-1.5 rounded-lg border border-slate-100">
                    <Server className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span dir="ltr" className="font-mono truncate">{item.affectedSystem}</span>
                  </div>
                )}

                {/* Tags */}
                {item.tags && item.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-3">
                    {item.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedTag(tag.slug);
                        }}
                        className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-blue-100 text-slate-600 hover:text-blue-700 text-[10px] font-medium transition-colors"
                      >
                        #{tag.slug}
                      </span>
                    ))}
                    {item.tags.length > 3 && (
                      <span className="text-[10px] text-slate-400 self-center">
                        +{item.tags.length - 3}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Card Footer */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                <div className="flex items-center gap-1.5">
                  <User className="w-3 h-3 text-slate-400" />
                  <span className="truncate max-w-[120px]">
                    {item.author
                      ? isRtl
                        ? item.author.fullNameAr || item.author.fullNameEn
                        : item.author.fullNameEn || item.author.fullNameAr
                      : 'Staff'}
                  </span>
                </div>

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
          ))}
        </div>
      )}

      {/* Detail Modal / Drawer */}
      {viewingEntry && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
          dir={isRtl ? 'rtl' : 'ltr'}
          onClick={(e) => {
            if (e.target === e.currentTarget) setViewingEntry(null);
          }}
        >
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] border border-slate-200 overflow-y-auto flex flex-col">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white border-b border-slate-100 px-6 py-4 flex items-start justify-between gap-4 rounded-t-2xl z-10">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span
                    dir="ltr"
                    className="px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs font-mono font-bold border border-blue-200"
                  >
                    {viewingEntry.entryCode}
                  </span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                    {viewingEntry.category}
                  </span>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                      viewingEntry.status === 'PUBLISHED'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}
                  >
                    {viewingEntry.status}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-slate-900">{viewingEntry.title}</h2>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {canEdit && (
                  <button
                    onClick={() => {
                      const curr = viewingEntry;
                      setViewingEntry(null);
                      handleOpenEdit(curr);
                    }}
                    className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 transition-colors"
                    title={t.common.edit}
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => setViewingEntry(null)}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-6 text-xs text-slate-700">
              {/* Metadata strip */}
              <div className="flex flex-wrap items-center gap-4 py-2.5 px-4 rounded-xl bg-slate-50 border border-slate-100 text-slate-500 text-[11px]">
                <div className="flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span>
                    {t.knowledge.author}:{' '}
                    <strong className="text-slate-800">
                      {viewingEntry.author
                        ? isRtl
                          ? viewingEntry.author.fullNameAr || viewingEntry.author.fullNameEn
                          : viewingEntry.author.fullNameEn || viewingEntry.author.fullNameAr
                        : t.knowledge.staffFallback}
                    </strong>
                  </span>
                </div>

                {viewingEntry.reviewedBy && (
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>
                      {t.knowledge.reviewer}:{' '}
                      <strong className="text-slate-800">
                        {isRtl
                          ? viewingEntry.reviewedBy.fullNameAr || viewingEntry.reviewedBy.fullNameEn
                          : viewingEntry.reviewedBy.fullNameEn || viewingEntry.reviewedBy.fullNameAr}
                      </strong>
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span dir="ltr">
                    {new Date(viewingEntry.updatedAt).toLocaleDateString()}
                  </span>
                </div>

                {viewingEntry.affectedSystem && (
                  <div className="flex items-center gap-1.5">
                    <Server className="w-3.5 h-3.5 text-slate-400" />
                    <span>
                      {t.knowledge.affectedSystem}:{' '}
                      <strong dir="ltr" className="text-slate-800 font-mono">
                        {viewingEntry.affectedSystem}
                      </strong>
                    </span>
                  </div>
                )}
              </div>

              {/* Summary */}
              {viewingEntry.summary && (
                <div className="p-4 rounded-xl bg-blue-50/50 border border-blue-100 text-slate-800 text-xs leading-relaxed">
                  <h4 className="font-bold text-blue-900 mb-1">{t.knowledge.summary}</h4>
                  <p>{viewingEntry.summary}</p>
                </div>
              )}

              {/* Body Markdown for Guide Articles */}
              {viewingEntry.entryType === 'GUIDE_ARTICLE' && viewingEntry.bodyMarkdown && (
                <div className="space-y-2">
                  <h4 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-blue-600" />
                    <span>{t.knowledge.content}</span>
                  </h4>
                  <div className="whitespace-pre-wrap leading-relaxed text-slate-800 font-sans p-4 bg-slate-50/50 rounded-xl border border-slate-100">
                    {viewingEntry.bodyMarkdown}
                  </div>
                </div>
              )}

              {/* Problem/Solution Specific Sections */}
              {viewingEntry.entryType === 'PROBLEM_SOLUTION' && (
                <div className="space-y-4">
                  {viewingEntry.symptoms && (
                    <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200/70">
                      <h4 className="font-bold text-amber-900 mb-1">{t.knowledge.symptoms}</h4>
                      <p className="whitespace-pre-wrap text-amber-950 leading-relaxed">
                        {viewingEntry.symptoms}
                      </p>
                    </div>
                  )}

                  {viewingEntry.possibleCauses && (
                    <div className="p-4 rounded-xl bg-rose-50/60 border border-rose-200/70">
                      <h4 className="font-bold text-rose-900 mb-1">{t.knowledge.possibleCauses}</h4>
                      <p className="whitespace-pre-wrap text-rose-950 leading-relaxed">
                        {viewingEntry.possibleCauses}
                      </p>
                    </div>
                  )}

                  {viewingEntry.diagnosticSteps && (
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                      <h4 className="font-bold text-slate-900 mb-1">{t.knowledge.diagnosticSteps}</h4>
                      <p className="whitespace-pre-wrap text-slate-800 leading-relaxed">
                        {viewingEntry.diagnosticSteps}
                      </p>
                    </div>
                  )}

                  {viewingEntry.resolutionSteps && (
                    <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200">
                      <h4 className="font-bold text-emerald-900 mb-1">{t.knowledge.resolutionSteps}</h4>
                      <div className="whitespace-pre-wrap text-emerald-950 leading-relaxed font-sans">
                        {viewingEntry.resolutionSteps}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Tags */}
              {viewingEntry.tags && viewingEntry.tags.length > 0 && (
                <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-1.5">
                  <span className="text-slate-400 text-xs">{t.knowledge.tags}:</span>
                  {viewingEntry.tags.map((tg) => (
                    <span
                      key={tg.id}
                      className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-mono font-medium"
                    >
                      #{tg.slug}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Entry Modal */}
      {isFormModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
          dir={isRtl ? 'rtl' : 'ltr'}
          onClick={(e) => {
            if (e.target === e.currentTarget && !isSaving) setIsFormModalOpen(false);
          }}
        >
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] border border-slate-200 overflow-y-auto flex flex-col">
            <div className="sticky top-0 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between z-10 rounded-t-2xl">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                {activeTab === 'GUIDE_ARTICLE' ? <BookOpen className="w-5 h-5 text-blue-600" /> : <HelpCircle className="w-5 h-5 text-blue-600" />}
                <span>{editingEntry ? t.knowledge.editEntry : t.knowledge.newEntry}</span>
              </h3>
              <button
                onClick={() => setIsFormModalOpen(false)}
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

              {/* Title */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.knowledge.titleLabel} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder={t.knowledge.titlePlaceholder}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-hidden focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
                />
              </div>

              {/* Category & Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.knowledge.categoryLabel} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    placeholder={t.knowledge.categoryPlaceholder}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-hidden focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.knowledge.statusLabel}
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-hidden focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
                  >
                    <option value="PUBLISHED">{t.knowledge.published}</option>
                    <option value="DRAFT">{t.knowledge.draft}</option>
                    <option value="ARCHIVED">{t.knowledge.archived}</option>
                  </select>
                </div>
              </div>

              {/* Summary */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.knowledge.summary}
                </label>
                <textarea
                  rows={2}
                  value={formData.summary}
                  onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                  placeholder={t.knowledge.summaryPlaceholder}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-hidden focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 resize-none"
                />
              </div>

              {/* If Guide Article: Body Markdown */}
              {activeTab === 'GUIDE_ARTICLE' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.knowledge.content}
                  </label>
                  <textarea
                    rows={8}
                    value={formData.bodyMarkdown}
                    onChange={(e) => setFormData({ ...formData, bodyMarkdown: e.target.value })}
                    placeholder={t.knowledge.contentPlaceholder}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-mono focus:outline-hidden focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 resize-y"
                  />
                </div>
              )}

              {/* If Problem Solution: Symptoms, Causes, Diagnostic, Resolution, Affected System */}
              {activeTab === 'PROBLEM_SOLUTION' && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t.knowledge.affectedSystem}
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={formData.affectedSystem}
                      onChange={(e) => setFormData({ ...formData, affectedSystem: e.target.value })}
                      placeholder={t.knowledge.affectedSystemPlaceholder}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-mono focus:outline-hidden focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 text-left"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t.knowledge.symptoms}
                    </label>
                    <textarea
                      rows={3}
                      value={formData.symptoms}
                      onChange={(e) => setFormData({ ...formData, symptoms: e.target.value })}
                      placeholder={t.knowledge.symptomsPlaceholder}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-hidden focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 resize-y"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t.knowledge.possibleCauses}
                    </label>
                    <textarea
                      rows={2}
                      value={formData.possibleCauses}
                      onChange={(e) => setFormData({ ...formData, possibleCauses: e.target.value })}
                      placeholder={t.knowledge.possibleCausesPlaceholder}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-hidden focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 resize-y"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t.knowledge.diagnosticSteps}
                    </label>
                    <textarea
                      rows={3}
                      value={formData.diagnosticSteps}
                      onChange={(e) => setFormData({ ...formData, diagnosticSteps: e.target.value })}
                      placeholder={t.knowledge.diagnosticPlaceholder}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-hidden focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 resize-y"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t.knowledge.resolutionSteps}
                    </label>
                    <textarea
                      rows={5}
                      value={formData.resolutionSteps}
                      onChange={(e) => setFormData({ ...formData, resolutionSteps: e.target.value })}
                      placeholder={t.knowledge.resolutionPlaceholder}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-hidden focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 resize-y"
                    />
                  </div>
                </>
              )}

              {/* Tags */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.knowledge.tags}
                </label>
                <input
                  type="text"
                  value={formData.tagsInput}
                  onChange={(e) => setFormData({ ...formData, tagsInput: e.target.value })}
                  placeholder={t.knowledge.tagsPlaceholder}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              {/* Form Buttons */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsFormModalOpen(false)}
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

export default KnowledgeCenterPage;
