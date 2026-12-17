import React, { useState, useEffect, useCallback } from 'react';
import {
  Database,
  Search,
  Plus,
  Copy,
  Check,
  Edit2,
  Trash2,
  AlertCircle,
  AlertTriangle,
  ShieldAlert,
  Loader2,
  X,
  ExternalLink,
  Server,
  Code2,
  Info,
  RefreshCw,
  Terminal,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { copyToClipboard } from '../utils/clipboard';

export interface SqlSnippetItem {
  id: string;
  title: string;
  commandType: 'SQL' | 'CMD';
  category: string;
  description: string | null;
  targetSystem: string | null;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  sqlCode: string;
  parametersAndPrecautions: string | null;
  createdAt: string;
  updatedAt: string;
}

export const SqlScriptsPage: React.FC = () => {
  const { t, isRtl } = useLanguage();
  const { user } = useAuth();
  const canEdit = user?.role !== 'READ_ONLY';

  const [snippets, setSnippets] = useState<SqlSnippetItem[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCommandType, setSelectedCommandType] = useState<'' | 'SQL' | 'CMD'>('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedRiskLevel, setSelectedRiskLevel] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Detail Modal
  const [viewingSnippet, setViewingSnippet] = useState<SqlSnippetItem | null>(null);

  // Form Modal (Add / Edit)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSnippet, setEditingSnippet] = useState<SqlSnippetItem | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    commandType: 'SQL' as 'SQL' | 'CMD',
    category: '',
    description: '',
    targetSystem: '',
    riskLevel: 'LOW' as 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL',
    sqlCode: '',
    parametersAndPrecautions: '',
  });

  const fetchCategories = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (selectedCommandType) params.append('commandType', selectedCommandType);
      const query = params.toString();
      const res = await fetch(`/api/knowledge/sql-snippets/categories${query ? `?${query}` : ''}`, {
        credentials: 'include',
      });
      const json = await res.json();
      if (json.success && json.data) {
        setCategories(json.data);
      }
    } catch (err) {
      console.error('Error fetching command categories:', err);
    }
  }, [selectedCommandType]);

  const fetchSnippets = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.append('q', searchQuery.trim());
      if (selectedCommandType) params.append('commandType', selectedCommandType);
      if (selectedCategory) params.append('category', selectedCategory);
      if (selectedRiskLevel) params.append('riskLevel', selectedRiskLevel);

      const res = await fetch(`/api/knowledge/sql-snippets?${params.toString()}`, { credentials: 'include' });
      const json = await res.json();
      if (json.success && json.data) {
        setSnippets(json.data);
      } else {
        setError(json.message || t.sqlScripts.fetchError);
      }
    } catch (err: any) {
      console.error('Error fetching commands:', err);
      setError(err.message || t.sqlScripts.fetchError);
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery, selectedCommandType, selectedCategory, selectedRiskLevel, t.sqlScripts.fetchError]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchSnippets();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchSnippets]);

  const handleCopy = async (id: string, code: string) => {
    try {
      await copyToClipboard(code);
      setCopiedId(id);
      setTimeout(() => {
        setCopiedId((curr) => (curr === id ? null : curr));
      }, 2000);
    } catch (err) {
      console.error('Failed to copy command:', err);
    }
  };

  const getCommandTypeBadge = (commandType?: string) => {
    if (commandType === 'CMD') {
      return {
        bg: 'bg-cyan-50 text-cyan-700 border-cyan-200',
        label: t.sqlScripts.typeCmd,
        blockLabel: t.sqlScripts.cmdLabel,
        isCmd: true,
      };
    }
    return {
      bg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      label: t.sqlScripts.typeSql,
      blockLabel: t.sqlScripts.sqlLabel,
      isCmd: false,
    };
  };

  const getRiskBadge = (level: SqlSnippetItem['riskLevel']) => {
    switch (level) {
      case 'LOW':
        return {
          bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
          label: t.sqlScripts.riskLow,
        };
      case 'MEDIUM':
        return {
          bg: 'bg-amber-50 text-amber-700 border-amber-200',
          label: t.sqlScripts.riskMedium,
        };
      case 'HIGH':
        return {
          bg: 'bg-orange-50 text-orange-700 border-orange-200',
          label: t.sqlScripts.riskHigh,
        };
      case 'CRITICAL':
        return {
          bg: 'bg-rose-50 text-rose-700 border-rose-200',
          label: t.sqlScripts.riskCritical,
        };
      default:
        return {
          bg: 'bg-slate-100 text-slate-700 border-slate-200',
          label: level,
        };
    }
  };

  const handleOpenAdd = () => {
    setEditingSnippet(null);
    setFormData({
      title: '',
      commandType: selectedCommandType || 'SQL',
      category: categories[0] || 'Health Check',
      description: '',
      targetSystem: '',
      riskLevel: 'LOW',
      sqlCode: '',
      parametersAndPrecautions: '',
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (snippet: SqlSnippetItem) => {
    setEditingSnippet(snippet);
    setFormData({
      title: snippet.title,
      commandType: snippet.commandType || 'SQL',
      category: snippet.category,
      description: snippet.description || '',
      targetSystem: snippet.targetSystem || '',
      riskLevel: snippet.riskLevel,
      sqlCode: snippet.sqlCode,
      parametersAndPrecautions: snippet.parametersAndPrecautions || '',
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.category.trim() || !formData.sqlCode.trim()) {
      setFormError(t.sqlScripts.validationError);
      return;
    }

    setIsSaving(true);
    setFormError(null);

    const payload = {
      title: formData.title.trim(),
      commandType: formData.commandType,
      category: formData.category.trim(),
      riskLevel: formData.riskLevel,
      sqlCode: formData.sqlCode.trim(),
      targetSystem: formData.targetSystem.trim() || null,
      description: formData.description.trim() || null,
      parametersAndPrecautions: formData.parametersAndPrecautions.trim() || null,
    };

    try {
      const url = editingSnippet
        ? `/api/knowledge/sql-snippets/${editingSnippet.id}`
        : '/api/knowledge/sql-snippets';
      const method = editingSnippet ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || t.sqlScripts.saveError);
      }

      setIsModalOpen(false);
      await fetchSnippets();
      await fetchCategories();
      if (viewingSnippet && editingSnippet && viewingSnippet.id === editingSnippet.id) {
        setViewingSnippet(json.data);
      }
    } catch (err: any) {
      setFormError(err.message || t.sqlScripts.saveError);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!canEdit) return;
    if (!window.confirm(t.sqlScripts.deleteConfirm)) return;

    try {
      const res = await fetch(`/api/knowledge/sql-snippets/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const json = await res.json();
      if (json.success) {
        setSnippets((prev) => prev.filter((item) => item.id !== id));
        if (viewingSnippet?.id === id) setViewingSnippet(null);
      } else {
        alert(json.message || t.sqlScripts.deleteError);
      }
    } catch (err) {
      console.error('Error deleting command:', err);
    }
  };

  return (
    <div className="space-y-4">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white px-4 py-3.5 rounded-xl border border-slate-200/80 border-t-2 border-t-rose-600 shadow-2xs">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-rose-600 text-white flex items-center justify-center shrink-0 shadow-xs">
            <Database className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight truncate">
                {t.sqlScripts.title}
              </h1>
              <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 text-[11px] font-semibold border border-rose-200/60 shrink-0">
                {t.sqlScripts.badgeLabel}
              </span>
            </div>
            <p className="text-xs text-slate-500 truncate">
              {t.sqlScripts.subtitle}
            </p>
          </div>
        </div>

        {canEdit && (
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer self-start sm:self-auto shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>{t.sqlScripts.addScript}</span>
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
            placeholder={t.sqlScripts.searchPlaceholder}
            className={`w-full py-2 rounded-xl border border-slate-200 text-xs focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 ${
              isRtl ? 'pr-10 pl-3' : 'pl-10 pr-3'
            }`}
          />
        </div>

        {/* Command Type Filter (All / SQL / CMD) */}
        <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200/80 shrink-0">
          {([
            { value: '', label: t.sqlScripts.allTypes },
            { value: 'SQL', label: t.sqlScripts.typeSql },
            { value: 'CMD', label: t.sqlScripts.typeCmd },
          ] as const).map((opt) => {
            const active = selectedCommandType === opt.value;
            return (
              <button
                key={opt.value || 'ALL'}
                type="button"
                onClick={() => setSelectedCommandType(opt.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Category Filter */}
        <div className="w-full md:w-52">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full py-2 px-3 rounded-xl border border-slate-200 text-xs bg-white text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          >
            <option value="">{t.sqlScripts.allCategories}</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {/* Risk Level Filter */}
        <div className="w-full md:w-48">
          <select
            value={selectedRiskLevel}
            onChange={(e) => setSelectedRiskLevel(e.target.value)}
            className="w-full py-2 px-3 rounded-xl border border-slate-200 text-xs bg-white text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          >
            <option value="">{t.sqlScripts.allRiskLevels}</option>
            <option value="LOW">{t.sqlScripts.riskLow}</option>
            <option value="MEDIUM">{t.sqlScripts.riskMedium}</option>
            <option value="HIGH">{t.sqlScripts.riskHigh}</option>
            <option value="CRITICAL">{t.sqlScripts.riskCritical}</option>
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

      {/* Snippets List */}
      {isLoading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center flex flex-col items-center justify-center gap-2 text-slate-400">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          <span className="text-xs">{t.common.loading}</span>
        </div>
      ) : snippets.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center flex flex-col items-center justify-center">
          <div className="w-14 h-14 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center mb-3">
            <Database className="w-7 h-7" />
          </div>
          <h3 className="text-base font-bold text-slate-900">{t.sqlScripts.empty}</h3>
          <p className="text-xs text-slate-500 max-w-sm mt-1">{t.sqlScripts.subtitle}</p>
          {canEdit && (
            <button
              onClick={handleOpenAdd}
              className="mt-4 flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{t.sqlScripts.addScript}</span>
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {snippets.map((item) => {
            const risk = getRiskBadge(item.riskLevel);
            const cmdType = getCommandTypeBadge(item.commandType);
            const isCopied = copiedId === item.id;
            return (
              <div
                key={item.id}
                className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-2xs hover:shadow-sm transition-all space-y-2.5"
              >
                {/* Header row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md border ${cmdType.bg}`}>
                      {cmdType.isCmd ? <Terminal className="w-3 h-3" /> : <Database className="w-3 h-3" />}
                      <span>{cmdType.label}</span>
                    </span>
                    <h3
                      onClick={() => setViewingSnippet(item)}
                      className="text-sm font-bold text-slate-900 hover:text-blue-600 transition-colors cursor-pointer"
                    >
                      {item.title}
                    </h3>
                    <span className="text-[11px] font-semibold text-slate-600 px-2 py-0.5 rounded-md bg-slate-100">
                      {item.category}
                    </span>
                    {item.targetSystem && (
                      <span dir="ltr" className="text-[10px] font-mono text-slate-500 px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200">
                        {item.targetSystem}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-auto">
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${risk.bg}`}>
                      {risk.label}
                    </span>

                    {canEdit && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleOpenEdit(item)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                          title={t.common.edit}
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                          title={t.common.delete}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Description */}
                {item.description && (
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                )}

                {/* Code Block - Strictly dir="ltr" font-mono */}
                <div className="relative group rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
                  <div className="flex items-center justify-between px-3 py-1.5 bg-slate-900/90 border-b border-slate-800 text-[10px] text-slate-400 font-mono">
                    <div className="flex items-center gap-1.5">
                      {cmdType.isCmd ? (
                        <Terminal className="w-3 h-3 text-cyan-400" />
                      ) : (
                        <Database className="w-3 h-3 text-indigo-400" />
                      )}
                      <span>{cmdType.blockLabel}</span>
                    </div>

                    <button
                      onClick={() => handleCopy(item.id, item.sqlCode)}
                      className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-semibold transition-all cursor-pointer ${
                        isCopied
                          ? 'bg-emerald-500 text-white'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
                      }`}
                    >
                      {isCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      <span>{isCopied ? t.common.copied : t.sqlScripts.copySql}</span>
                    </button>
                  </div>

                  <pre
                    dir="ltr"
                    className="p-4 text-xs font-mono text-emerald-300 overflow-x-auto max-h-48 leading-relaxed whitespace-pre select-all text-left"
                  >
                    {item.sqlCode}
                  </pre>
                </div>

                {/* Parameters & Precautions Preview */}
                {item.parametersAndPrecautions && (
                  <div className="flex items-start gap-2 text-xs text-amber-800 bg-amber-50/70 p-2.5 rounded-xl border border-amber-200/60">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <span className="font-bold block text-[11px] mb-0.5">
                        {t.sqlScripts.parametersPrecautions}
                      </span>
                      <p className="line-clamp-2 text-[11px]">{item.parametersAndPrecautions}</p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Detail Modal */}
      {viewingSnippet && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
          dir={isRtl ? 'rtl' : 'ltr'}
          onClick={(e) => {
            if (e.target === e.currentTarget) setViewingSnippet(null);
          }}
        >
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] border border-slate-200 overflow-y-auto flex flex-col">
            <div className="sticky top-0 bg-white border-b border-slate-100 px-6 py-4 flex items-start justify-between gap-4 rounded-t-2xl z-10">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md border ${getCommandTypeBadge(viewingSnippet.commandType).bg}`}>
                    {getCommandTypeBadge(viewingSnippet.commandType).isCmd ? (
                      <Terminal className="w-3 h-3" />
                    ) : (
                      <Database className="w-3 h-3" />
                    )}
                    <span>{getCommandTypeBadge(viewingSnippet.commandType).label}</span>
                  </span>
                  <h2 className="text-lg font-bold text-slate-900">{viewingSnippet.title}</h2>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                    {viewingSnippet.category}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getRiskBadge(viewingSnippet.riskLevel).bg}`}>
                    {getRiskBadge(viewingSnippet.riskLevel).label}
                  </span>
                </div>
                {viewingSnippet.targetSystem && (
                  <p className="text-xs text-slate-500 flex items-center gap-1.5">
                    <span>{t.common.target}:</span>
                    <span dir="ltr" className="font-mono">{viewingSnippet.targetSystem}</span>
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2">
                {canEdit && (
                  <button
                    onClick={() => {
                      const curr = viewingSnippet;
                      setViewingSnippet(null);
                      handleOpenEdit(curr);
                    }}
                    className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 transition-colors"
                    title={t.common.edit}
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => setViewingSnippet(null)}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-5 text-xs text-slate-700">
              {viewingSnippet.description && (
                <div>
                  <h4 className="font-bold text-slate-900 mb-1">{t.sqlScripts.descriptionLabel}</h4>
                  <p className="leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                    {viewingSnippet.description}
                  </p>
                </div>
              )}

              {/* Full SQL Block */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <h4 className="font-bold text-slate-900">{t.sqlScripts.sqlCode}</h4>
                  <button
                    onClick={() => handleCopy(viewingSnippet.id, viewingSnippet.sqlCode)}
                    className="flex items-center gap-1 px-3 py-1 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
                  >
                    {copiedId === viewingSnippet.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedId === viewingSnippet.id ? t.common.copied : t.sqlScripts.copySql}</span>
                  </button>
                </div>
                <div dir="ltr" className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 p-4">
                  <pre className="text-xs font-mono text-emerald-300 overflow-x-auto leading-relaxed select-all text-left">
                    {viewingSnippet.sqlCode}
                  </pre>
                </div>
              </div>

              {/* Parameters & Precautions */}
              {viewingSnippet.parametersAndPrecautions && (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 space-y-1">
                  <h4 className="font-bold flex items-center gap-1.5 text-amber-900">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    <span>{t.sqlScripts.parametersPrecautions}</span>
                  </h4>
                  <p className="whitespace-pre-wrap leading-relaxed font-sans text-xs">
                    {viewingSnippet.parametersAndPrecautions}
                  </p>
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
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] border border-slate-200 overflow-y-auto flex flex-col">
            <div className="sticky top-0 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between z-10 rounded-t-2xl">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Database className="w-5 h-5 text-rose-600" />
                <span>{editingSnippet ? t.sqlScripts.editScript : t.sqlScripts.addScript}</span>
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

              {/* Command Type & Title */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.sqlScripts.commandTypeLabel} <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, commandType: 'SQL' })}
                      className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                        formData.commandType === 'SQL'
                          ? 'bg-indigo-50 text-indigo-700 border-indigo-300 ring-2 ring-indigo-500/20'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <Database className="w-3.5 h-3.5" />
                      <span>{t.sqlScripts.typeSql}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, commandType: 'CMD' })}
                      className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                        formData.commandType === 'CMD'
                          ? 'bg-cyan-50 text-cyan-700 border-cyan-300 ring-2 ring-cyan-500/20'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <Terminal className="w-3.5 h-3.5" />
                      <span>{t.sqlScripts.typeCmd}</span>
                    </button>
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.sqlScripts.titleLabel} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder={t.sqlScripts.titlePlaceholder}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-hidden focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                  />
                </div>
              </div>

              {/* Category, Risk Level, Target System */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.sqlScripts.categoryLabel} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    placeholder={t.sqlScripts.categoryPlaceholder}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-hidden focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.sqlScripts.riskLevel} <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.riskLevel}
                    onChange={(e) => setFormData({ ...formData, riskLevel: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-hidden focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                  >
                    <option value="LOW">{t.sqlScripts.riskLow}</option>
                    <option value="MEDIUM">{t.sqlScripts.riskMedium}</option>
                    <option value="HIGH">{t.sqlScripts.riskHigh}</option>
                    <option value="CRITICAL">{t.sqlScripts.riskCritical}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.sqlScripts.targetSystem}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={formData.targetSystem}
                    onChange={(e) => setFormData({ ...formData, targetSystem: e.target.value })}
                    placeholder={t.sqlScripts.targetSystemPlaceholder}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-mono focus:outline-hidden focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 text-left"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.sqlScripts.descriptionLabel}
                </label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder={t.sqlScripts.descriptionPlaceholder}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-hidden focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 resize-none"
                />
              </div>

              {/* Command Code */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.sqlScripts.sqlCode} <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={8}
                  required
                  dir="ltr"
                  value={formData.sqlCode}
                  onChange={(e) => setFormData({ ...formData, sqlCode: e.target.value })}
                  placeholder={
                    formData.commandType === 'CMD'
                      ? t.sqlScripts.sqlCodePlaceholderCmd
                      : t.sqlScripts.sqlCodePlaceholder
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-mono focus:outline-hidden focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 resize-y text-left"
                />
              </div>

              {/* Parameters & Precautions */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.sqlScripts.parametersPrecautions}
                </label>
                <textarea
                  rows={3}
                  value={formData.parametersAndPrecautions}
                  onChange={(e) => setFormData({ ...formData, parametersAndPrecautions: e.target.value })}
                  placeholder={t.sqlScripts.parametersPlaceholder}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-hidden focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 resize-y"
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
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow-xs disabled:opacity-50"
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

export default SqlScriptsPage;
