import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Search,
  Plus,
  ArrowRight,
  ArrowLeft,
  Building2,
  Phone,
  Mail,
  MapPin,
  Clock,
  Layers,
  FolderArchive,
  Key,
  CheckSquare,
  X,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

interface ClientItem {
  id: string;
  code: string;
  nameEn: string;
  nameAr: string;
  contactName: string | null;
  contactPhone: string | null;
  contactEmail: string | null;
  location: string | null;
  supportTier: string | null;
  technicalNotes: string | null;
  isActive: boolean;
  createdAt: string;
  _count: {
    dataCollections: number;
    credentials: number;
    checklistExecutions: number;
  };
}

export const ClientsDirectory: React.FC = () => {
  const { t, isRtl } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [clients, setClients] = useState<ClientItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    code: '',
    nameEn: '',
    nameAr: '',
    contactName: '',
    contactPhone: '',
    contactEmail: '',
    location: '',
    supportTier: 'Tier 1 - 4-hour response',
    technicalNotes: '',
  });

  const fetchClients = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (statusFilter !== 'all') params.append('status', statusFilter);

      const res = await fetch(`/api/clients?${params.toString()}`, {
        credentials: 'include',
      });
      const data = await res.json();
      if (data.success) {
        setClients(data.clients || []);
      }
    } catch (err) {
      console.error('Failed to fetch clients:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchClients();
    }, 200);
    return () => clearTimeout(timer);
  }, [search, statusFilter]);

  const handleCreateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nameEn.trim() || !formData.nameAr.trim()) {
      setModalError(
        isRtl
          ? 'يرجى إدخال اسم العميل باللغتين الإنجليزية والعربية'
          : 'Please enter client name in both English and Arabic'
      );
      return;
    }

    setModalError(null);
    setIsSubmitting(true);

    try {
      const payload = {
        nameEn: formData.nameEn.trim(),
        nameAr: formData.nameAr.trim(),
        ...Object.fromEntries(
          (['code', 'contactName', 'contactPhone', 'contactEmail', 'location', 'supportTier', 'technicalNotes'] as const)
            .map((field) => [field, formData[field].trim() || undefined])
        ),
      };
      const res = await fetch('/api/clients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setIsModalOpen(false);
        setFormData({
          code: '',
          nameEn: '',
          nameAr: '',
          contactName: '',
          contactPhone: '',
          contactEmail: '',
          location: '',
          supportTier: 'Tier 1 - 4-hour response',
          technicalNotes: '',
        });
        fetchClients();
        navigate(`/clients/${data.client.id}`);
      } else {
        setModalError(data.message || (data.fieldErrors && Object.entries(data.fieldErrors).map(([field, message]) => `${field}: ${message}`).join('; ')) || 'Failed to create client profile');
      }
    } catch (err: any) {
      setModalError(err.message || 'Network error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;
  const canCreate = user && user.role !== 'READ_ONLY';

  return (
    <div className="space-y-4">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white px-4 py-3.5 rounded-xl border border-slate-200/80 border-t-2 border-t-indigo-600 shadow-2xs">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs">
            <Users className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight truncate">
              {t.clients.title}
            </h1>
            <p className="text-xs text-slate-500 truncate">{t.clients.subtitle}</p>
          </div>
        </div>

        {canCreate && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-semibold text-xs shadow-xs transition-all cursor-pointer shrink-0 self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>{t.clients.addClient}</span>
          </button>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-3 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xs">
        <div className="relative w-full sm:w-80">
          <div
            className={`absolute inset-y-0 flex items-center pointer-events-none text-slate-400 ${
              isRtl ? 'right-3' : 'left-3'
            }`}
          >
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.common.search}
            className={`w-full h-9 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all ${
              isRtl ? 'pr-9 pl-3' : 'pl-9 pr-3'
            }`}
          />
        </div>

        <div className="flex items-center gap-1.5 w-full sm:w-auto">
          <span className="text-xs text-slate-500 font-medium px-2">{t.common.status}:</span>
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
                statusFilter === 'all'
                  ? 'bg-white text-blue-600 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.common.all}
            </button>
            <button
              onClick={() => setStatusFilter('active')}
              className={`px-3 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
                statusFilter === 'active'
                  ? 'bg-white text-blue-600 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.common.active}
            </button>
            <button
              onClick={() => setStatusFilter('inactive')}
              className={`px-3 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
                statusFilter === 'inactive'
                  ? 'bg-white text-blue-600 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.common.inactive}
            </button>
          </div>
        </div>
      </div>

      {/* Clients Grid */}
      {isLoading ? (
        <div className="p-12 flex flex-col items-center justify-center text-slate-400 gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          <span className="text-xs font-semibold">{t.common.loading}</span>
        </div>
      ) : clients.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center">
          <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">
            {isRtl ? 'لم يتم العثور على عملاء' : 'No clients found'}
          </h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            {isRtl
              ? 'جرّب تعديل معايير البحث أو أضف عميلاً جديداً لبدء العمليات الفنية.'
              : 'Try adjusting your search query or create a new client to begin technical operations.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {clients.map((client) => {
            const clientName = isRtl
              ? client.nameAr || client.nameEn
              : client.nameEn || client.nameAr;

            return (
              <div
                key={client.id}
                onClick={() => navigate(`/clients/${client.id}`)}
                className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-2xs hover:shadow-sm hover:border-indigo-300 transition-all cursor-pointer flex flex-col justify-between group"
              >
                <div>
                  {/* Top Bar: Code & Active Status */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      dir="ltr"
                      className="px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 text-xs font-bold border border-blue-200/70 tracking-wider"
                    >
                      {client.code}
                    </span>

                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border whitespace-nowrap ${
                        client.isActive
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-slate-100 text-slate-600 border-slate-200'
                      }`}
                    >
                      {client.isActive ? t.clients.activeSupport : t.clients.inactiveSupport}
                    </span>
                  </div>

                  {/* Client Name */}
                  <h2 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1">
                    {clientName}
                  </h2>

                  {/* Subtitle / Alternate name */}
                  <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                    {isRtl ? client.nameEn : client.nameAr}
                  </p>

                  {/* Meta Details */}
                  <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                    {client.location && (
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{client.location}</span>
                      </div>
                    )}
                    {client.contactName && (
                      <div className="flex items-center gap-2">
                        <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{client.contactName}</span>
                      </div>
                    )}
                    {client.supportTier && (
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate font-medium text-slate-700">
                          {client.supportTier}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer Badges & Action */}
                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3 text-slate-500 font-medium">
                    <span
                      className="flex items-center gap-1 hover:text-slate-800"
                      title={t.clients.tabs.dataCollection}
                    >
                      <FolderArchive className="w-3.5 h-3.5 text-blue-500" />
                      <span dir="ltr">{client._count.dataCollections}</span>
                    </span>
                    <span
                      className="flex items-center gap-1 hover:text-slate-800"
                      title={t.clients.tabs.credentials}
                    >
                      <Key className="w-3.5 h-3.5 text-amber-500" />
                      <span dir="ltr">{client._count.credentials}</span>
                    </span>
                    <span
                      className="flex items-center gap-1 hover:text-slate-800"
                      title={t.clients.tabs.checklists}
                    >
                      <CheckSquare className="w-3.5 h-3.5 text-emerald-500" />
                      <span dir="ltr">{client._count.checklistExecutions}</span>
                    </span>
                  </div>

                  <span className="text-blue-600 font-semibold group-hover:translate-x-1 group-hover:rtl:-translate-x-1 transition-transform flex items-center gap-1 text-[11px]">
                    <span>{t.common.viewDetails}</span>
                    <ArrowIcon className="w-3 h-3" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Client Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Building2 className="w-5 h-5 text-blue-600" />
                <span>{t.clients.addClient}</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalError && (
              <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleCreateClient} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.clients.clientCode}{' '}
                    <span className="text-slate-400 font-normal">({t.common.optional})</span>
                  </label>
                  <input
                    type="text"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    placeholder="e.g. CL-9043"
                    dir="ltr"
                    className="w-full h-9 rounded-lg border border-slate-200 px-3 text-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.clients.supportTier}
                  </label>
                  <input
                    type="text"
                    value={formData.supportTier}
                    onChange={(e) => setFormData({ ...formData, supportTier: e.target.value })}
                    placeholder="e.g. Tier 1 - 4-hour response"
                    className="w-full h-9 rounded-lg border border-slate-200 px-3 text-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.clients.nameEn} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.nameEn}
                  onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })}
                  placeholder="e.g. Client ABC Trading"
                  className="w-full h-9 rounded-lg border border-slate-200 px-3 text-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.clients.nameAr} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.nameAr}
                  onChange={(e) => setFormData({ ...formData, nameAr: e.target.value })}
                  placeholder="مثال: شركة أ ب ج للتجارة"
                  dir="rtl"
                  className="w-full h-9 rounded-lg border border-slate-200 px-3 text-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-right"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.clients.contactName}
                  </label>
                  <input
                    type="text"
                    value={formData.contactName}
                    onChange={(e) => setFormData({ ...formData, contactName: e.target.value })}
                    placeholder="e.g. Khalid Al-Ghamdi"
                    className="w-full h-9 rounded-lg border border-slate-200 px-3 text-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.clients.contactPhone}
                  </label>
                  <input
                    type="text"
                    value={formData.contactPhone}
                    onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                    placeholder="+966 50 ..."
                    dir="ltr"
                    className="w-full h-9 rounded-lg border border-slate-200 px-3 text-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.clients.contactEmail}
                  </label>
                  <input
                    type="email"
                    value={formData.contactEmail}
                    onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                    placeholder="info@company.sa"
                    dir="ltr"
                    className="w-full h-9 rounded-lg border border-slate-200 px-3 text-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.clients.location}
                  </label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="e.g. Riyadh, Saudi Arabia"
                    className="w-full h-9 rounded-lg border border-slate-200 px-3 text-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.clients.technicalNotes}
                </label>
                <textarea
                  rows={3}
                  value={formData.technicalNotes}
                  onChange={(e) => setFormData({ ...formData, technicalNotes: e.target.value })}
                  placeholder="Primary domain, active directory server IP, gateway, or restoration context..."
                  className="w-full rounded-lg border border-slate-200 p-2.5 text-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white shadow-sm transition-all cursor-pointer disabled:opacity-60"
                >
                  {isSubmitting ? t.common.saving : t.common.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
