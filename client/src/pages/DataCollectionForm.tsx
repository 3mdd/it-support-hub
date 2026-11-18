import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  FolderArchive,
  Save,
  FileEdit,
  X,
  Plus,
  Trash2,
  HardDrive,
  CheckCircle2,
  AlertCircle,
  FileUp,
  ChevronRight,
  ChevronLeft,
  Loader2,
  Upload,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

interface DataItem {
  id?: string;
  itemName: string;
  itemType: string;
  description: string;
  originalSourcePath: string;
  estimatedSizeDisplay: string;
}

export const DataCollectionForm: React.FC = () => {
  const { id: clientId, recordId } = useParams<{ id: string; recordId?: string }>();
  const { t, isRtl } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();

  const isEditMode = Boolean(recordId);

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Client info
  const [clientInfo, setClientInfo] = useState<{ id: string; code: string; nameEn: string; nameAr: string } | null>(null);

  // Form Fields matching Handoff Section 5.2
  // A. General
  const [reason, setReason] = useState('Hard disk replacement & system migration');
  const [externalTicketRef, setExternalTicketRef] = useState('');

  // B. Source Device
  const [sourceDeviceName, setSourceDeviceName] = useState('CLIENT-PC-01');
  const [sourceOs, setSourceOs] = useState('Windows 10 Pro');
  const [sourceDomainOrEnv, setSourceDomainOrEnv] = useState('ABC.LOCAL');
  const [sourceNotes, setSourceNotes] = useState('');

  // C. Data Items (Repeatable)
  const [items, setItems] = useState<DataItem[]>([
    {
      itemName: 'Database Backup',
      itemType: 'Database Backup (.bak)',
      description: 'Full database backup prior to disk upgrade',
      originalSourcePath: 'D:\\SQLBackups\\ABC_ERP.bak',
      estimatedSizeDisplay: '42.2 GB',
    },
    {
      itemName: 'User Documents & Workspace',
      itemType: 'User Documents',
      description: 'Desktop files, Excel ledgers, and document archives',
      originalSourcePath: 'C:\\Users\\Finance\\Documents',
      estimatedSizeDisplay: '6.0 GB',
    },
  ]);

  // D. Destination / Storage Location
  const [storageType, setStorageType] = useState<string>('SHARED_NETWORK');
  const [destinationDeviceName, setDestinationDeviceName] = useState('NAS-SUPPORT-01');
  const [destinationFolderPath, setDestinationFolderPath] = useState('\\\\NAS-SUPPORT-01\\ClientBackups\\');
  const [custodianNameOrTeam, setCustodianNameOrTeam] = useState('IT Support Infrastructure Team');

  // E. Verification
  const [verificationStatus, setVerificationStatus] = useState<'NOT_CHECKED' | 'VERIFIED' | 'FAILED'>('VERIFIED');
  const [verificationNotes, setVerificationNotes] = useState('');
  const [evidenceFile, setEvidenceFile] = useState<File | null>(null);

  // F. Additional Notes
  const [generalNotes, setGeneralNotes] = useState('');

  // Fetch initial data
  useEffect(() => {
    const loadInitialData = async () => {
      setIsLoading(true);
      try {
        if (!clientId) return;

        // Fetch client details
        const clientRes = await fetch(`/api/clients/${clientId}`, { credentials: 'include' });
        const clientData = await clientRes.json();
        if (clientData.success) {
          setClientInfo(clientData.client);
          if (!isEditMode) {
            setDestinationFolderPath(`\\\\NAS-SUPPORT-01\\ClientBackups\\${clientData.client.code}\\`);
          }
        }

        // If editing existing record, load its data
        if (recordId) {
          const recRes = await fetch(`/api/data-collections/${recordId}`, { credentials: 'include' });
          const recData = await recRes.json();
          if (recData.success && recData.record) {
            const r = recData.record;
            setReason(r.reason);
            setExternalTicketRef(r.externalTicketRef || '');
            setSourceDeviceName(r.sourceDeviceName);
            setSourceOs(r.sourceOs || '');
            setSourceDomainOrEnv(r.sourceDomainOrEnv || '');
            setSourceNotes(r.sourceNotes || '');
            setStorageType(r.storageType);
            setDestinationDeviceName(r.destinationDeviceName);
            setDestinationFolderPath(r.destinationFolderPath);
            setCustodianNameOrTeam(r.custodianNameOrTeam);
            setVerificationStatus(r.verificationStatus);
            setVerificationNotes(r.verificationNotes || '');
            setGeneralNotes(r.generalNotes || '');
            if (r.items && r.items.length > 0) {
              setItems(
                r.items.map((it: any) => ({
                  id: it.id,
                  itemName: it.itemName,
                  itemType: it.itemType,
                  description: it.description || '',
                  originalSourcePath: it.originalSourcePath,
                  estimatedSizeDisplay: it.estimatedSizeDisplay || '',
                }))
              );
            }
          }
        }
      } catch (err) {
        console.error('Failed to load initial form data:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadInitialData();
  }, [clientId, recordId]);

  // Item Management
  const handleAddItem = () => {
    setItems([
      ...items,
      {
        itemName: '',
        itemType: '',
        description: '',
        originalSourcePath: '',
        estimatedSizeDisplay: '',
      },
    ]);
  };

  const handleRemoveItem = (index: number) => {
    if (items.length <= 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  const handleItemChange = (index: number, field: keyof DataItem, value: string) => {
    const updated = [...items];
    updated[index] = { ...updated[index], [field]: value };
    setItems(updated);
  };

  // Submit Handler
  const handleSave = async (stateToSave: 'DRAFT' | 'SAVED') => {
    if (!reason.trim() || !sourceDeviceName.trim() || !destinationDeviceName.trim() || !destinationFolderPath.trim()) {
      setErrorMessage(
        isRtl ? 'يرجى استكمال الحقول الإلزامية المطلوبة' : 'Please complete all required fields.'
      );
      return;
    }

    for (const it of items) {
      if (!it.itemName.trim() || !it.originalSourcePath.trim()) {
        setErrorMessage(
          isRtl
            ? 'يجب تحديد اسم العنصر ومساره الأصلي لكل عنصر مجمع'
            : 'Each collected item must have an Item Name and Original Source Path.'
        );
        return;
      }
    }

    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const payload = {
        reason,
        externalTicketRef: externalTicketRef || null,
        recordState: stateToSave,
        verificationStatus,
        verificationNotes: verificationNotes || null,
        sourceDeviceName,
        sourceOs: sourceOs || null,
        sourceDomainOrEnv: sourceDomainOrEnv || null,
        sourceNotes: sourceNotes || null,
        storageType,
        destinationDeviceName,
        destinationFolderPath,
        custodianNameOrTeam,
        generalNotes: generalNotes || null,
        items: items.map((it, idx) => ({
          itemName: it.itemName,
          itemType: it.itemType || 'General Data',
          description: it.description || null,
          originalSourcePath: it.originalSourcePath,
          estimatedSizeDisplay: it.estimatedSizeDisplay || null,
          sortOrder: idx + 1,
        })),
      };

      const url = isEditMode
        ? `/api/data-collections/${recordId}`
        : `/api/clients/${clientId}/data-collections`;

      const method = isEditMode ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        const savedId = recordId || data.recordId;

        // If evidence attachment was selected, upload it now
        if (evidenceFile && savedId) {
          const formFile = new FormData();
          formFile.append('file', evidenceFile);
          await fetch(`/api/data-collections/${savedId}/attachments`, {
            method: 'POST',
            credentials: 'include',
            body: formFile,
          }).catch((err) => console.error('Attachment upload failed:', err));
        }

        navigate(`/clients/${clientId}/data-collection/${savedId}`);
      } else {
        setErrorMessage(data.message || 'Failed to save data collection record');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Network error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const Chevron = isRtl ? ChevronLeft : ChevronRight;

  if (isLoading) {
    return (
      <div className="p-16 flex flex-col items-center justify-center text-slate-400 gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        <span className="text-xs font-semibold">{t.common.loading}</span>
      </div>
    );
  }

  const clientName = isRtl
    ? clientInfo?.nameAr || clientInfo?.nameEn
    : clientInfo?.nameEn || clientInfo?.nameAr;

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-slate-500 font-medium">
        <span
          onClick={() => navigate('/clients')}
          className="hover:text-blue-600 transition-colors cursor-pointer"
        >
          {t.breadcrumbs.clients}
        </span>
        <Chevron className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        <span
          onClick={() => navigate(`/clients/${clientId}`)}
          className="hover:text-blue-600 transition-colors cursor-pointer"
        >
          {clientName}
        </span>
        <Chevron className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        <span className="text-slate-900 font-semibold">
          {isEditMode ? t.dataCollection.editRecordTitle : t.dataCollection.newRecordTitle}
        </span>
      </nav>

      {/* Top Header & Actions Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 border border-blue-200 flex items-center justify-center shrink-0">
            <FolderArchive className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              {isEditMode ? t.dataCollection.editRecordTitle : t.dataCollection.newRecordTitle}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              {clientName} <span dir="ltr">({clientInfo?.code})</span>
            </p>
          </div>
        </div>

        {/* Action Buttons (Consistent top & bottom per Handoff Section 5.2) */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate(`/clients/${clientId}`)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
          >
            {t.common.cancel}
          </button>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => handleSave('DRAFT')}
            className="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-semibold shadow-2xs transition-colors cursor-pointer disabled:opacity-60"
          >
            {t.dataCollection.form.saveDraft}
          </button>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => handleSave('SAVED')}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all cursor-pointer disabled:opacity-60"
          >
            {isSubmitting ? t.common.saving : t.dataCollection.form.saveRecord}
          </button>
        </div>
      </div>

      {errorMessage && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2.5 shadow-xs">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* SECTION A: GENERAL INFORMATION */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
        <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
          {t.dataCollection.sections.general}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {t.dataCollection.reason} <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Hard disk replacement, PC format, database backup..."
              className="w-full h-9 rounded-lg border border-slate-200 px-3 text-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {t.dataCollection.ticketRef}{' '}
              <span className="text-slate-400 font-normal">({t.common.optional})</span>
            </label>
            <input
              type="text"
              value={externalTicketRef}
              onChange={(e) => setExternalTicketRef(e.target.value)}
              placeholder="e.g. INC-8821"
              dir="ltr"
              className="w-full h-9 rounded-lg border border-slate-200 px-3 text-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 text-xs text-slate-500">
          <div>
            <span className="font-medium text-slate-400 block mb-0.5">{t.dataCollection.technician}:</span>
            <span className="font-semibold text-slate-800">
              {isRtl ? user?.fullNameAr || user?.fullNameEn : user?.fullNameEn} ({user?.username})
            </span>
          </div>

          <div>
            <span className="font-medium text-slate-400 block mb-0.5">{t.dataCollection.collectedAt}:</span>
            <span className="font-semibold text-slate-800">
              {new Date().toLocaleDateString(isRtl ? 'ar-SA' : 'en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}{' '}
              (Auto)
            </span>
          </div>
        </div>
      </div>

      {/* SECTION B: SOURCE DEVICE */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
        <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
          {t.dataCollection.sections.source}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {t.dataCollection.sourceDevice} <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={sourceDeviceName}
              onChange={(e) => setSourceDeviceName(e.target.value)}
              placeholder="e.g. CLIENT-PC-01"
              dir="ltr"
              className="w-full h-9 rounded-lg border border-slate-200 px-3 text-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {t.dataCollection.sourceOs}
            </label>
            <input
              type="text"
              value={sourceOs}
              onChange={(e) => setSourceOs(e.target.value)}
              placeholder="e.g. Windows 10 Enterprise"
              dir="ltr"
              className="w-full h-9 rounded-lg border border-slate-200 px-3 text-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {t.dataCollection.sourceDomain}
            </label>
            <input
              type="text"
              value={sourceDomainOrEnv}
              onChange={(e) => setSourceDomainOrEnv(e.target.value)}
              placeholder="e.g. ABC.LOCAL"
              dir="ltr"
              className="w-full h-9 rounded-lg border border-slate-200 px-3 text-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            {t.dataCollection.sourceNotes}
          </label>
          <textarea
            rows={2}
            value={sourceNotes}
            onChange={(e) => setSourceNotes(e.target.value)}
            placeholder="SMART warnings, physical condition, bitlocker key status..."
            className="w-full rounded-lg border border-slate-200 p-2.5 text-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
        </div>
      </div>

      {/* SECTION C: DATA COLLECTED (REPEATABLE ITEMS PER HANDOFF SECTION 5.2) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-sm font-bold text-slate-900">{t.dataCollection.sections.dataItems}</h2>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {isRtl
                ? 'المسار الأصلي يحدد لكل عنصر على حدة لأن البيانات تجمع من مجلدات وأقراص متعددة'
                : 'Each item defines its own Original Source Path since files are gathered from multiple disks'}
            </p>
          </div>

          <button
            type="button"
            onClick={handleAddItem}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.dataCollection.form.addItem}</span>
          </button>
        </div>

        <div className="space-y-4">
          {items.map((item, index) => (
            <div
              key={index}
              className="p-4 rounded-xl border border-slate-200/70 bg-slate-50/50 space-y-3 relative group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center text-[10px]">
                    {index + 1}
                  </span>
                  <span>{item.itemName || `Item #${index + 1}`}</span>
                </span>

                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(index)}
                    className="text-slate-400 hover:text-red-600 p-1 rounded transition-colors cursor-pointer"
                    title={t.dataCollection.form.removeItem}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    {t.dataCollection.form.itemName} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={item.itemName}
                    onChange={(e) => handleItemChange(index, 'itemName', e.target.value)}
                    placeholder="e.g. ERP SQL Database Backup"
                    className="w-full h-8 rounded-lg bg-white border border-slate-200 px-3 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    {t.dataCollection.form.itemType}
                  </label>
                  <input
                    type="text"
                    value={item.itemType}
                    onChange={(e) => handleItemChange(index, 'itemType', e.target.value)}
                    placeholder="e.g. Database (.bak), Docs"
                    className="w-full h-8 rounded-lg bg-white border border-slate-200 px-3 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    {t.dataCollection.form.itemSourcePath} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={item.originalSourcePath}
                    onChange={(e) => handleItemChange(index, 'originalSourcePath', e.target.value)}
                    placeholder="e.g. D:\SQLBackups\ABC_ERP.bak"
                    dir="ltr"
                    className="w-full h-8 rounded-lg bg-white border border-slate-200 px-3 text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    {t.dataCollection.form.itemEstimatedSize}
                  </label>
                  <input
                    type="text"
                    value={item.estimatedSizeDisplay}
                    onChange={(e) => handleItemChange(index, 'estimatedSizeDisplay', e.target.value)}
                    placeholder="e.g. 42.2 GB"
                    dir="ltr"
                    className="w-full h-8 rounded-lg bg-white border border-slate-200 px-3 text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  {t.dataCollection.form.itemDescription}
                </label>
                <input
                  type="text"
                  value={item.description}
                  onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                  placeholder="Notes on files included, specific tables, or exclusion rules..."
                  className="w-full h-8 rounded-lg bg-white border border-slate-200 px-3 text-xs"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION D: DESTINATION / STORAGE LOCATION */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
        <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
          {t.dataCollection.sections.destination}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {t.dataCollection.storageType} <span className="text-red-500">*</span>
            </label>
            <select
              value={storageType}
              onChange={(e) => setStorageType(e.target.value)}
              className="w-full h-9 rounded-lg border border-slate-200 px-3 text-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            >
              <option value="SHARED_NETWORK">{t.dataCollection.storageSharedNetwork}</option>
              <option value="SUPPORT_TEAM_PC">{t.dataCollection.storageTeamPc}</option>
              <option value="TECHNICIAN_PC">{t.dataCollection.storageTechnicianPc}</option>
              <option value="EXTERNAL_STORAGE">{t.dataCollection.storageExternal}</option>
              <option value="OTHER">{t.dataCollection.storageOther}</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {t.dataCollection.destinationDevice} <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={destinationDeviceName}
              onChange={(e) => setDestinationDeviceName(e.target.value)}
              placeholder="e.g. NAS-SUPPORT-01 or SUPPORT-PC-02"
              dir="ltr"
              className="w-full h-9 rounded-lg border border-slate-200 px-3 text-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            {t.dataCollection.destinationPath} <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            value={destinationFolderPath}
            onChange={(e) => setDestinationFolderPath(e.target.value)}
            placeholder="e.g. \\NAS-SUPPORT-01\ClientBackups\CL-9042\"
            dir="ltr"
            className="w-full h-9 rounded-lg border border-slate-200 px-3 text-xs font-mono focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            {t.dataCollection.custodian} <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            value={custodianNameOrTeam}
            onChange={(e) => setCustodianNameOrTeam(e.target.value)}
            placeholder="e.g. IT Support Infrastructure Team"
            className="w-full h-9 rounded-lg border border-slate-200 px-3 text-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
        </div>
      </div>

      {/* SECTION E: INTEGRITY VERIFICATION */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
        <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
          {t.dataCollection.sections.verification}
        </h2>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-2">
            {t.dataCollection.verification} <span className="text-red-500">*</span>
          </label>
          <div className="flex flex-wrap gap-3">
            <label className="flex items-center gap-2 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
              <input
                type="radio"
                name="verification"
                value="VERIFIED"
                checked={verificationStatus === 'VERIFIED'}
                onChange={() => setVerificationStatus('VERIFIED')}
                className="text-emerald-600 focus:ring-emerald-500"
              />
              <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>{t.dataCollection.statusVerified}</span>
              </span>
            </label>

            <label className="flex items-center gap-2 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
              <input
                type="radio"
                name="verification"
                value="NOT_CHECKED"
                checked={verificationStatus === 'NOT_CHECKED'}
                onChange={() => setVerificationStatus('NOT_CHECKED')}
                className="text-slate-600 focus:ring-slate-500"
              />
              <span className="text-xs font-semibold text-slate-700">
                {t.dataCollection.statusNotChecked}
              </span>
            </label>

            <label className="flex items-center gap-2 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
              <input
                type="radio"
                name="verification"
                value="FAILED"
                checked={verificationStatus === 'FAILED'}
                onChange={() => setVerificationStatus('FAILED')}
                className="text-red-600 focus:ring-red-500"
              />
              <span className="text-xs font-semibold text-red-700 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4" />
                <span>{t.dataCollection.statusFailed}</span>
              </span>
            </label>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            {t.dataCollection.verificationNotes}
          </label>
          <textarea
            rows={2}
            value={verificationNotes}
            onChange={(e) => setVerificationNotes(e.target.value)}
            placeholder="Details of manual verification check, test restore results, folder size confirmation..."
            className="w-full rounded-lg border border-slate-200 p-2.5 text-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
        </div>

        {/* Optional Evidence Attachment */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            {t.dataCollection.form.uploadEvidence}{' '}
            <span className="text-slate-400 font-normal">({t.common.optional})</span>
          </label>
          <div className="flex items-center gap-3">
            <input
              type="file"
              id="evidenceUpload"
              accept=".png,.jpg,.jpeg,.webp,.pdf"
              onChange={(e) => setEvidenceFile(e.target.files?.[0] || null)}
              className="text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
            />
            {evidenceFile && (
              <span className="text-xs text-emerald-600 font-medium truncate max-w-xs">
                {evidenceFile.name} ({(evidenceFile.size / (1024 * 1024)).toFixed(2)} MB)
              </span>
            )}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">{t.dataCollection.form.uploadEvidenceHint}</p>
        </div>
      </div>

      {/* SECTION F: ADDITIONAL NOTES */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
        <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
          {t.dataCollection.sections.notes}
        </h2>

        <div>
          <textarea
            rows={3}
            value={generalNotes}
            onChange={(e) => setGeneralNotes(e.target.value)}
            placeholder="Any extra operational remarks or instructions for the next technician..."
            className="w-full rounded-lg border border-slate-200 p-2.5 text-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate(`/clients/${clientId}`)}
          className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
        >
          {t.common.cancel}
        </button>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => handleSave('DRAFT')}
            className="px-4 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-semibold shadow-2xs transition-colors cursor-pointer disabled:opacity-60"
          >
            {t.dataCollection.form.saveDraft}
          </button>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => handleSave('SAVED')}
            className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all cursor-pointer disabled:opacity-60"
          >
            {isSubmitting ? t.common.saving : t.dataCollection.form.saveRecord}
          </button>
        </div>
      </div>
    </div>
  );
};
