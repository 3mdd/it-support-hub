import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Building2,
  Phone,
  Mail,
  MapPin,
  Clock,
  Edit3,
  Plus,
  FolderArchive,
  FolderGit2,
  Key,
  CheckSquare,
  FileText,
  ChevronRight,
  ChevronLeft,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Eye,
  HardDrive,
  User,
  ExternalLink,
  ShieldAlert,
  Loader2,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { DataCollectionHistoryTab } from '../components/client/DataCollectionHistoryTab';
import { AccessCredentialsTab } from '../components/credentials/AccessCredentialsTab';
import { ClientChecklistsTab } from '../components/checklists/ClientChecklistsTab';
import { ClientNetworkPathsTab } from '../components/clients/ClientNetworkPathsTab';

interface ClientProfileData {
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
  updatedAt: string;
  _count: {
    dataCollections: number;
    credentials: number;
    checklistExecutions: number;
  };
  dataCollections: any[];
  auditLogs: any[];
}

export const ClientProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { t, isRtl } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [client, setClient] = useState<ClientProfileData | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'credentials' | 'dataCollection' | 'checklists' | 'networkPaths'>('overview');
  const [networkPathsCount, setNetworkPathsCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);
  const updateChecklistCount = useCallback((count: number) => {
    setClient((prev) => prev ? { ...prev, _count: { ...prev._count, checklistExecutions: count } } : prev);
  }, []);

  // Edit Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [editFormData, setEditFormData] = useState({
    nameEn: '',
    nameAr: '',
    contactName: '',
    contactPhone: '',
    contactEmail: '',
    location: '',
    supportTier: '',
    technicalNotes: '',
    isActive: true,
  });

  const fetchClientProfile = async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const res = await fetch(`/api/clients/${id}`, {
        credentials: 'include',
      });
      const data = await res.json();
      if (data.success && data.client) {
        setClient(data.client);
        setEditFormData({
          nameEn: data.client.nameEn || '',
          nameAr: data.client.nameAr || '',
          contactName: data.client.contactName || '',
          contactPhone: data.client.contactPhone || '',
          contactEmail: data.client.contactEmail || '',
          location: data.client.location || '',
          supportTier: data.client.supportTier || '',
          technicalNotes: data.client.technicalNotes || '',
          isActive: data.client.isActive,
        });
        // Fetch Network Paths count
        fetch(`/api/clients/${id}/network-paths?includeInactive=true`, { credentials: 'include' })
          .then((r) => r.json())
          .then((pData) => {
            if (pData.success && pData.data?.paths) {
              setNetworkPathsCount(pData.data.paths.length);
            }
          })
          .catch(() => {});
      }
    } catch (err) {
      console.error('Failed to load client profile:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchClientProfile();
  }, [id]);

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;

    setIsUpdating(true);
    setEditError(null);

    try {
      const payload = {
        nameEn: editFormData.nameEn.trim(),
        nameAr: editFormData.nameAr.trim(),
        isActive: editFormData.isActive,
        ...Object.fromEntries(
          (['contactName', 'contactPhone', 'contactEmail', 'location', 'supportTier', 'technicalNotes'] as const)
            .map((field) => [field, editFormData[field].trim() || undefined])
        ),
      };
      const res = await fetch(`/api/clients/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setIsEditModalOpen(false);
        fetchClientProfile();
      } else {
        setEditError(data.message || (data.fieldErrors && Object.entries(data.fieldErrors).map(([field, message]) => `${field}: ${message}`).join('; ')) || 'Failed to update client');
      }
    } catch (err: any) {
      setEditError(err.message || 'Network error');
    } finally {
      setIsUpdating(false);
    }
  };

  const Chevron = isRtl ? ChevronLeft : ChevronRight;
  const canEdit = user && user.role !== 'READ_ONLY';

  if (isLoading) {
    return (
      <div className="p-16 flex flex-col items-center justify-center text-slate-400 gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        <span className="text-xs font-semibold">{t.common.loading}</span>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
        <h2 className="text-lg font-bold text-slate-800">
          {isRtl ? 'العميل غير موجود' : 'Client Not Found'}
        </h2>
        <button
          onClick={() => navigate('/clients')}
          className="mt-4 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold"
        >
          {t.common.back}
        </button>
      </div>
    );
  }

  const clientDisplayName = isRtl
    ? client.nameAr || client.nameEn
    : client.nameEn || client.nameAr;

  return (
    <div className="space-y-6">
      {/* Title-Case Breadcrumbs with Chevron Separator per Handoff Section 4 */}
      <nav className="flex items-center gap-2 text-xs text-slate-500 font-medium">
        <span
          onClick={() => navigate('/clients')}
          className="hover:text-blue-600 transition-colors cursor-pointer"
        >
          {t.breadcrumbs.clients}
        </span>
        <Chevron className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        <span className="text-slate-900 font-semibold">{clientDisplayName}</span>
        {activeTab === 'dataCollection' && (
          <>
            <Chevron className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="text-slate-600">{t.clients.tabs.dataCollection}</span>
          </>
        )}
      </nav>

      {/* Client Profile Header (strictly matching Handoff Section 5.1 / 01_Client_Profile_*.png) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-bold text-lg shrink-0 shadow-md shadow-blue-500/20">
            <Building2 className="w-7 h-7" />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                {clientDisplayName}
              </h1>
              <span
                dir="ltr"
                className="px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs font-bold border border-blue-200 font-mono tracking-wider whitespace-nowrap"
              >
                {client.code}
              </span>
              <span
                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border whitespace-nowrap ${
                  client.isActive
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-slate-100 text-slate-600 border-slate-200'
                }`}
              >
                {client.isActive ? t.clients.activeSupport : t.clients.inactiveSupport}
              </span>
            </div>

            <p className="text-xs text-slate-500 mt-1">
              {isRtl ? client.nameEn : client.nameAr}
            </p>
          </div>
        </div>

        {/* Header Actions */}
        <div className="flex items-center gap-2.5 shrink-0 self-start md:self-auto">
          {canEdit && (
            <button
              onClick={() => setIsEditModalOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5 text-slate-500" />
              <span>{t.clients.editClient}</span>
            </button>
          )}

          {canEdit && (
            <button
              onClick={() => navigate(`/clients/${client.id}/data-collection/new`)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{t.clients.overview.newCollectionAction}</span>
            </button>
          )}
        </div>
      </div>

      {/* Four Client Tabs per Handoff Section 5.1 */}
      <div className="border-b border-slate-200">
        <nav className="flex space-x-2 rtl:space-x-reverse" aria-label="Tabs">
          {/* Tab 1: Overview */}
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-3 px-4 border-b-2 font-semibold text-xs flex items-center gap-2 transition-colors cursor-pointer ${
              activeTab === 'overview'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>{t.clients.tabs.overview}</span>
          </button>

          {/* Tab 2: Access Credentials (Placeholder for Step 5) */}
          <button
            onClick={() => setActiveTab('credentials')}
            className={`py-3 px-4 border-b-2 font-semibold text-xs flex items-center gap-2 transition-colors cursor-pointer ${
              activeTab === 'credentials'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
            }`}
          >
            <Key className="w-4 h-4" />
            <span>{t.clients.tabs.credentials}</span>
            <span
              dir="ltr"
              className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-100 text-slate-600 font-bold"
            >
              {client._count.credentials}
            </span>
          </button>

          {/* Tab 3: Data Collection */}
          <button
            onClick={() => setActiveTab('dataCollection')}
            className={`py-3 px-4 border-b-2 font-semibold text-xs flex items-center gap-2 transition-colors cursor-pointer ${
              activeTab === 'dataCollection'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
            }`}
          >
            <FolderArchive className="w-4 h-4" />
            <span>{t.clients.tabs.dataCollection}</span>
            <span
              dir="ltr"
              className="px-1.5 py-0.2 rounded-full text-[10px] bg-blue-100 text-blue-700 font-bold"
            >
              {client._count.dataCollections}
            </span>
          </button>

          {/* Tab 4: Checklists (Placeholder for Step 6) */}
          <button
            onClick={() => setActiveTab('checklists')}
            className={`py-3 px-4 border-b-2 font-semibold text-xs flex items-center gap-2 transition-colors cursor-pointer ${
              activeTab === 'checklists'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
            }`}
          >
            <CheckSquare className="w-4 h-4" />
            <span>{t.clients.tabs.checklists}</span>
            <span
              dir="ltr"
              className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-100 text-slate-600 font-bold"
            >
              {client._count.checklistExecutions}
            </span>
          </button>

          {/* Tab 5: Network Paths */}
          <button
            onClick={() => setActiveTab('networkPaths')}
            className={`py-3 px-4 border-b-2 font-semibold text-xs flex items-center gap-2 transition-colors cursor-pointer ${
              activeTab === 'networkPaths'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
            }`}
          >
            <FolderGit2 className="w-4 h-4" />
            <span>{t.clients.tabs.networkPaths}</span>
            <span
              dir="ltr"
              className="px-1.5 py-0.2 rounded-full text-[10px] bg-blue-100 text-blue-700 font-bold"
            >
              {networkPathsCount}
            </span>
          </button>
        </nav>
      </div>

      {/* Tab Content Display */}

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Card 1: Basic Client Information */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs lg:col-span-1 space-y-4">
              <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-blue-600" />
                <span>{t.clients.overview.basicInfoTitle}</span>
              </h2>

              <div className="space-y-3 text-xs">
                {client.contactName && (
                  <div>
                    <span className="text-slate-400 block text-[11px] mb-0.5 font-medium">
                      {t.clients.contactName}
                    </span>
                    <span className="font-semibold text-slate-800">{client.contactName}</span>
                  </div>
                )}

                {client.contactPhone && (
                  <div>
                    <span className="text-slate-400 block text-[11px] mb-0.5 font-medium">
                      {t.clients.contactPhone}
                    </span>
                    <span dir="ltr" className="font-mono text-slate-800 block text-left rtl:text-right">
                      {client.contactPhone}
                    </span>
                  </div>
                )}

                {client.contactEmail && (
                  <div>
                    <span className="text-slate-400 block text-[11px] mb-0.5 font-medium">
                      {t.clients.contactEmail}
                    </span>
                    <span dir="ltr" className="text-slate-800 font-mono block text-left rtl:text-right">
                      {client.contactEmail}
                    </span>
                  </div>
                )}

                {client.location && (
                  <div>
                    <span className="text-slate-400 block text-[11px] mb-0.5 font-medium">
                      {t.clients.location}
                    </span>
                    <span className="text-slate-800">{client.location}</span>
                  </div>
                )}

                {client.supportTier && (
                  <div>
                    <span className="text-slate-400 block text-[11px] mb-0.5 font-medium">
                      {t.clients.supportTier}
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 font-semibold text-xs border border-blue-200/60">
                      <Clock className="w-3 h-3" />
                      <span>{client.supportTier}</span>
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Card 2: Technical Notes */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs lg:col-span-2 flex flex-col">
              <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
                <HardDrive className="w-4 h-4 text-blue-600" />
                <span>{t.clients.overview.technicalNotesTitle}</span>
              </h2>

              <div className="mt-3 text-xs text-slate-700 whitespace-pre-wrap leading-relaxed font-mono bg-slate-50 p-4 rounded-xl border border-slate-100 flex-1">
                {client.technicalNotes || (
                  <span className="text-slate-400 italic">
                    {isRtl ? 'لا توجد ملاحظات تقنية مدونة' : 'No technical notes recorded.'}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Card 3: Recent Data Collection Records */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <FolderArchive className="w-4 h-4 text-blue-600" />
                <span>{t.clients.overview.recentCollectionsTitle}</span>
              </h2>
              <button
                onClick={() => setActiveTab('dataCollection')}
                className="text-xs text-blue-600 hover:text-blue-700 font-semibold cursor-pointer"
              >
                {t.common.all} ({client._count.dataCollections})
              </button>
            </div>

            {client.dataCollections.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">
                {t.clients.overview.noCollections}
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="text-[11px] font-bold text-slate-500 uppercase bg-slate-50/70 border-b border-slate-100">
                    <tr>
                      <th className="px-3 py-2.5">{t.dataCollection.reason}</th>
                      <th className="px-3 py-2.5">{t.dataCollection.sourceDevice}</th>
                      <th className="px-3 py-2.5">{t.dataCollection.destinationPath}</th>
                      <th className="px-3 py-2.5">{t.dataCollection.technician} / {t.common.date}</th>
                      <th className="px-3 py-2.5 text-center">{t.dataCollection.verification}</th>
                      <th className="px-3 py-2.5 text-center">{t.common.actions}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {client.dataCollections.map((dc) => (
                      <tr key={dc.id} className="hover:bg-slate-50/60">
                        <td className="px-3 py-2.5">
                          <div className="font-semibold text-slate-800">{dc.reason}</div>
                          <span dir="ltr" className="text-[10px] font-mono text-blue-600 font-bold">
                            {dc.recordCode}
                          </span>
                        </td>
                        <td className="px-3 py-2.5">
                          <span dir="ltr" className="font-mono text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded">
                            {dc.sourceDeviceName}
                          </span>
                        </td>
                        <td className="px-3 py-2.5">
                          <span dir="ltr" className="font-mono text-[11px] text-slate-500 truncate max-w-[200px] block" title={dc.destinationFolderPath}>
                            {dc.destinationFolderPath}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 whitespace-nowrap">
                          <div className="font-medium text-slate-800">
                            {isRtl ? dc.technician.fullNameAr || dc.technician.fullNameEn : dc.technician.fullNameEn}
                          </div>
                          <span className="text-[10px] text-slate-400">
                            {new Date(dc.collectedAt).toLocaleDateString()}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-center whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                              dc.verificationStatus === 'VERIFIED'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : dc.verificationStatus === 'FAILED'
                                ? 'bg-red-50 text-red-700 border-red-200'
                                : 'bg-slate-100 text-slate-600 border-slate-200'
                            }`}
                          >
                            {dc.verificationStatus}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-center whitespace-nowrap">
                          <button
                            onClick={() => navigate(`/clients/${client.id}/data-collection/${dc.id}`)}
                            className="px-2 py-1 rounded bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 text-xs font-semibold"
                          >
                            {t.common.viewDetails}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Card 4: Recent Technical Activities Feed */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
            <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-600" />
              <span>{t.clients.overview.recentActivitiesTitle}</span>
            </h2>

            {client.auditLogs.length === 0 ? (
              <p className="text-xs text-slate-400 py-3 text-center">
                {t.clients.overview.noActivities}
              </p>
            ) : (
              <div className="space-y-2">
                {client.auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-center justify-between text-xs py-2 px-3 rounded-xl bg-slate-50/70 border border-slate-100"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="font-semibold text-slate-800 text-[11px] font-mono px-2 py-0.5 bg-blue-50 text-blue-700 rounded border border-blue-200/50">
                        {log.action}
                      </span>
                      <span className="text-slate-600 truncate max-w-sm">
                        {log.details ? String(log.details).slice(0, 70) : log.entityType}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-slate-400 text-[11px] shrink-0">
                      <span>{log.user ? (isRtl ? log.user.fullNameAr : log.user.fullNameEn) : 'System'}</span>
                      <span>•</span>
                      <span dir="ltr">{new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: ACCESS CREDENTIALS */}
      {activeTab === 'credentials' && (
        <AccessCredentialsTab
          clientId={client.id}
          clientName={clientDisplayName}
          clientCode={client.code}
          onCountUpdate={(newCount) => setClient((prev) => prev ? { ...prev, _count: { ...prev._count, credentials: newCount } } : prev)}
        />
      )}

      {/* TAB 3: DATA COLLECTION (Complete Workflow) */}
      {activeTab === 'dataCollection' && (
        <DataCollectionHistoryTab
          clientId={client.id}
          onRecordCountUpdate={(newCount) => {
            setClient((prev) =>
              prev ? { ...prev, _count: { ...prev._count, dataCollections: newCount } } : prev
            );
          }}
        />
      )}

      {/* TAB 4: CHECKLISTS */}
      {activeTab === 'checklists' && (
        <ClientChecklistsTab clientId={client.id} clientName={clientDisplayName} clientCode={client.code} onCountUpdate={updateChecklistCount} />
      )}

      {/* TAB 5: NETWORK PATHS */}
      {activeTab === 'networkPaths' && (
        <ClientNetworkPathsTab
          clientId={client.id}
          onCountChange={(cnt) => setNetworkPathsCount(cnt)}
        />
      )}

      {/* Edit Client Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-blue-600" />
                <span>{t.clients.editClient}</span>
              </h3>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {editError && (
              <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{editError}</span>
              </div>
            )}

            <form onSubmit={handleEditSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.clients.nameEn} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={editFormData.nameEn}
                  onChange={(e) => setEditFormData({ ...editFormData, nameEn: e.target.value })}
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
                  value={editFormData.nameAr}
                  onChange={(e) => setEditFormData({ ...editFormData, nameAr: e.target.value })}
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
                    value={editFormData.contactName}
                    onChange={(e) => setEditFormData({ ...editFormData, contactName: e.target.value })}
                    className="w-full h-9 rounded-lg border border-slate-200 px-3 text-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.clients.contactPhone}
                  </label>
                  <input
                    type="text"
                    value={editFormData.contactPhone}
                    onChange={(e) => setEditFormData({ ...editFormData, contactPhone: e.target.value })}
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
                    value={editFormData.contactEmail}
                    onChange={(e) => setEditFormData({ ...editFormData, contactEmail: e.target.value })}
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
                    value={editFormData.supportTier}
                    onChange={(e) => setEditFormData({ ...editFormData, supportTier: e.target.value })}
                    className="w-full h-9 rounded-lg border border-slate-200 px-3 text-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.clients.location}
                </label>
                <input
                  type="text"
                  value={editFormData.location}
                  onChange={(e) => setEditFormData({ ...editFormData, location: e.target.value })}
                  className="w-full h-9 rounded-lg border border-slate-200 px-3 text-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.clients.technicalNotes}
                </label>
                <textarea
                  rows={3}
                  value={editFormData.technicalNotes}
                  onChange={(e) => setEditFormData({ ...editFormData, technicalNotes: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 p-2.5 text-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-mono"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="clientIsActive"
                  checked={editFormData.isActive}
                  onChange={(e) => setEditFormData({ ...editFormData, isActive: e.target.checked })}
                  className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4"
                />
                <label htmlFor="clientIsActive" className="text-xs font-semibold text-slate-800 cursor-pointer">
                  {t.clients.activeSupport}
                </label>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white shadow-sm transition-all cursor-pointer disabled:opacity-60"
                >
                  {isUpdating ? t.common.saving : t.common.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
