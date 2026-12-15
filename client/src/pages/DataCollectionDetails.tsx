import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  FolderArchive,
  ArrowLeft,
  ArrowRight,
  Edit3,
  Printer,
  Copy,
  Check,
  CheckCircle2,
  AlertCircle,
  Clock,
  HardDrive,
  Server,
  User,
  Calendar,
  Download,
  FileText,
  ChevronRight,
  ChevronLeft,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { copyToClipboard } from '../utils/clipboard';

export const DataCollectionDetails: React.FC = () => {
  const { id: clientId, recordId } = useParams<{ id: string; recordId: string }>();
  const { t, isRtl } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [record, setRecord] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCopied, setIsCopied] = useState(false);

  const fetchRecord = async () => {
    if (!recordId) return;
    setIsLoading(true);
    try {
      const res = await fetch(`/api/data-collections/${recordId}`, {
        credentials: 'include',
      });
      const data = await res.json();
      if (data.success && data.record) {
        setRecord(data.record);
      }
    } catch (err) {
      console.error('Failed to load data collection details:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRecord();
  }, [recordId]);

  const handleCopyPath = () => {
    if (!record?.destinationFolderPath) return;
    copyToClipboard(record.destinationFolderPath);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  const Chevron = isRtl ? ChevronLeft : ChevronRight;
  const ArrowIcon = isRtl ? ArrowRight : ArrowLeft;
  const canEdit = user && user.role !== 'READ_ONLY';

  if (isLoading) {
    return (
      <div className="p-16 flex flex-col items-center justify-center text-slate-400 gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        <span className="text-xs font-semibold">{t.common.loading}</span>
      </div>
    );
  }

  if (!record) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
        <h2 className="text-lg font-bold text-slate-800">
          {isRtl ? 'السجل غير موجود' : 'Record Not Found'}
        </h2>
        <button
          onClick={() => navigate(`/clients/${clientId}`)}
          className="mt-4 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold"
        >
          {t.common.back}
        </button>
      </div>
    );
  }

  const clientName = isRtl
    ? record.client.nameAr || record.client.nameEn
    : record.client.nameEn || record.client.nameAr;

  const techName = isRtl
    ? record.technician.fullNameAr || record.technician.fullNameEn
    : record.technician.fullNameEn || record.technician.fullNameAr;

  // Strip leading "1. " / "أ. " numbering prefix from section keys used as card headers
  const stripPrefix = (s: string) => s.replace(/^[\d\u0623-\u0648]+[\.\u002E]\s*/, '');

  // Map storageType enum → human-readable translated label
  const storageTypeLabel: Record<string, string> = {
    TECHNICIAN_PC: t.dataCollection.storageTechnicianPc,
    SUPPORT_TEAM_PC: t.dataCollection.storageTeamPc,
    SHARED_NETWORK: t.dataCollection.storageSharedNetwork,
    EXTERNAL_STORAGE: t.dataCollection.storageExternal,
    OTHER: t.dataCollection.storageOther,
  };

  const formattedDate = new Date(record.collectedAt).toLocaleDateString(
    isRtl ? 'ar-SA' : 'en-US',
    {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }
  );

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12 print:p-0 print:max-w-none">
      {/* Breadcrumb (hidden in print) */}
      <nav className="flex items-center gap-2 text-xs text-slate-500 font-medium print:hidden">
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
        <span
          onClick={() => navigate(`/clients/${clientId}`)}
          className="hover:text-blue-600 transition-colors cursor-pointer"
        >
          {t.breadcrumbs.dataCollection}
        </span>
        <Chevron className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        <span className="text-slate-900 font-semibold font-mono" dir="ltr">
          {record.recordCode}
        </span>
      </nav>

      {/* Header Bar matching Handoff Section 5.3 (03_Data_Collection_Details_*.png) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold text-slate-900 font-mono tracking-wider" dir="ltr">
              {record.recordCode}
            </h1>

            {/* State Badge */}
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                record.recordState === 'SAVED'
                  ? 'bg-blue-50 text-blue-700 border-blue-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}
            >
              {record.recordState === 'SAVED'
                ? t.dataCollection.stateSaved
                : t.dataCollection.stateDraft}
            </span>

            {/* Verification Badge */}
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                record.verificationStatus === 'VERIFIED'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : record.verificationStatus === 'FAILED'
                  ? 'bg-red-50 text-red-700 border-red-200'
                  : 'bg-slate-100 text-slate-600 border-slate-200'
              }`}
            >
              {record.verificationStatus === 'VERIFIED' && <CheckCircle2 className="w-3.5 h-3.5" />}
              {record.verificationStatus === 'FAILED' && <AlertCircle className="w-3.5 h-3.5" />}
              {record.verificationStatus === 'NOT_CHECKED' && <Clock className="w-3.5 h-3.5" />}
              <span>
                {record.verificationStatus === 'VERIFIED'
                  ? t.dataCollection.statusVerified
                  : record.verificationStatus === 'FAILED'
                  ? t.dataCollection.statusFailed
                  : t.dataCollection.statusNotChecked}
              </span>
            </span>

            {/* Revision Count */}
            <span className="text-[11px] text-slate-400 font-mono">
              Rev {record.revisionCount}
            </span>
          </div>

          <p className="text-xs text-slate-500 mt-1">
            {clientName} <span dir="ltr">({record.client.code})</span>
          </p>
        </div>

        {/* Header Action Buttons (Print retains in header; Share Record was removed per Handoff Section 5.3) */}
        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <button
            onClick={() => navigate(`/clients/${clientId}`)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
          >
            <ArrowIcon className="w-3.5 h-3.5 text-slate-500" />
            <span>{t.dataCollection.details.backToHistory}</span>
          </button>

          {canEdit && (
            <button
              onClick={() => navigate(`/clients/${clientId}/data-collection/${record.id}/edit`)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5 text-slate-500" />
              <span>{t.common.edit}</span>
            </button>
          )}

          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-slate-300" />
            <span>{t.common.printExport}</span>
          </button>
        </div>
      </div>

      {/* General Context and Chain of Custody */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
        <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
          {t.dataCollection.details.chainOfCustody}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div>
            <span className="text-slate-400 block text-[11px] mb-0.5 font-medium">
              {t.dataCollection.reason}:
            </span>
            <span className="font-semibold text-slate-900">{record.reason}</span>
          </div>

          <div>
            <span className="text-slate-400 block text-[11px] mb-0.5 font-medium">
              {t.dataCollection.ticketRef}:
            </span>
            {record.externalTicketRef ? (
              <span dir="ltr" className="font-mono text-slate-800 bg-slate-100 px-2 py-0.5 rounded font-bold">
                {record.externalTicketRef}
              </span>
            ) : (
              <span className="text-slate-400 italic">—</span>
            )}
          </div>

          <div>
            <span className="text-slate-400 block text-[11px] mb-0.5 font-medium">
              {t.dataCollection.technician}:
            </span>
            <span className="font-semibold text-slate-900">{techName}</span>
          </div>

          <div>
            <span className="text-slate-400 block text-[11px] mb-0.5 font-medium">
              {t.dataCollection.collectedAt}:
            </span>
            <span className="text-slate-700">{formattedDate}</span>
          </div>
        </div>
      </div>

      {/* Comparison: Source Device vs Destination Storage */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Source Device Box */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 pb-2 border-b border-slate-100">
            <HardDrive className="w-4 h-4 text-blue-600" />
            <span>{stripPrefix(t.dataCollection.sections.source)}</span>
          </h3>

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">{t.dataCollection.sourceDevice}:</span>
              <span dir="ltr" className="font-mono font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded">
                {record.sourceDeviceName}
              </span>
            </div>

            {record.sourceOs && (
              <div className="flex items-center justify-between">
                <span className="text-slate-400">{t.dataCollection.sourceOs}:</span>
                <span className="text-slate-700 font-medium">{record.sourceOs}</span>
              </div>
            )}

            {record.sourceDomainOrEnv && (
              <div className="flex items-center justify-between">
                <span className="text-slate-400">{t.dataCollection.sourceDomain}:</span>
                <span dir="ltr" className="font-mono text-slate-700">
                  {record.sourceDomainOrEnv}
                </span>
              </div>
            )}

            {record.sourceNotes && (
              <div className="pt-2 border-t border-slate-100 text-slate-600 text-[11px] bg-slate-50 p-2.5 rounded-lg">
                {record.sourceNotes}
              </div>
            )}
          </div>
        </div>

        {/* Destination Storage Box */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 pb-2 border-b border-slate-100">
            <Server className="w-4 h-4 text-blue-600" />
            <span>{stripPrefix(t.dataCollection.sections.destination)}</span>
          </h3>

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">{t.dataCollection.storageType}:</span>
              <span className="font-semibold text-slate-800">{storageTypeLabel[record.storageType] ?? record.storageType}</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-slate-400">{t.dataCollection.destinationDevice}:</span>
              <span dir="ltr" className="font-mono font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded">
                {record.destinationDeviceName}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-slate-400">{t.dataCollection.custodian}:</span>
              <span className="text-slate-700 font-medium">{record.custodianNameOrTeam}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Full Destination Path with 1-Click Copy Path Button */}
      <div className="bg-blue-50/70 rounded-2xl border border-blue-200/80 p-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <span className="text-[11px] font-bold text-blue-900 block mb-1">
              {t.dataCollection.destinationPath}:
            </span>
            <div
              dir="ltr"
              className="font-mono text-xs text-blue-950 font-bold bg-white/80 p-2.5 rounded-xl border border-blue-200/60 break-all select-all text-left"
            >
              {record.destinationFolderPath}
            </div>
          </div>

          <button
            onClick={handleCopyPath}
            className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-xs transition-colors shrink-0 cursor-pointer self-start sm:self-center"
          >
            {isCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{isCopied ? t.common.copied : t.common.copyPath}</span>
          </button>
        </div>
      </div>

      {/* Data Collected Inventory Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/40">
          <h2 className="text-sm font-bold text-slate-900">
            {t.dataCollection.details.inventoryTitle} ({record.items.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 border-b border-slate-200/80 text-[11px] font-bold text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3 w-10 text-center">#</th>
                <th className="px-4 py-3 min-w-[180px]">{t.dataCollection.form.itemName}</th>
                <th className="px-4 py-3">{t.dataCollection.form.itemType}</th>
                <th className="px-4 py-3 min-w-[260px]">{t.dataCollection.form.itemSourcePath}</th>
                <th className="px-4 py-3 text-right">{t.dataCollection.form.itemEstimatedSize}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {record.items.map((item: any, idx: number) => (
                <tr key={item.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3 text-center text-slate-400 font-mono">{idx + 1}</td>
                  <td className="px-4 py-3">
                    <span className="font-semibold text-slate-900">{item.itemName}</span>
                    {item.description && (
                      <p className="text-[11px] text-slate-500 mt-0.5">{item.description}</p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{item.itemType}</td>
                  <td className="px-4 py-3">
                    <span
                      dir="ltr"
                      className="font-mono text-[11px] text-slate-800 bg-slate-50 px-2 py-0.5 rounded border border-slate-200/60 block"
                    >
                      {item.originalSourcePath}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-bold text-slate-800" dir="ltr">
                    {item.estimatedSizeDisplay || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Integrity Verification Sign-off & Notes */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 pb-2 border-b border-slate-100">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>{t.dataCollection.details.verificationSignOff}</span>
        </h2>

        <div className="text-xs space-y-2">
          <p className="text-slate-600 leading-relaxed">
            {record.verificationNotes || (
              <span className="text-slate-400 italic">
                {isRtl ? 'لا توجد ملاحظات تحقق مدونة' : 'No verification notes recorded.'}
              </span>
            )}
          </p>
          <div className="text-[11px] text-slate-400 pt-2 border-t border-slate-100">
            {isRtl
              ? 'التحقق تم يدوياً بواسطة الفني المسؤول المسجل بالسجل'
              : 'Integrity manually validated by the responsible technician recorded on file'}
          </div>
        </div>
      </div>

      {/* Evidence Attachments */}
      {record.attachments && record.attachments.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 pb-2 border-b border-slate-100">
            <FileText className="w-4 h-4 text-blue-600" />
            <span>{t.dataCollection.details.evidenceAttachments}</span>
          </h2>

          <div className="space-y-2">
            {record.attachments.map((att: any) => (
              <div
                key={att.id}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="font-semibold text-slate-800 truncate" dir="ltr">
                    {att.originalFilename}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    ({(Number(att.fileSizeBytes) / (1024 * 1024)).toFixed(2)} MB)
                  </span>
                </div>

                <a
                  href={`/api/attachments/${att.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-blue-600 hover:text-blue-700 text-xs font-semibold shadow-2xs transition-colors shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{t.common.download}</span>
                </a>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Additional General Notes if present */}
      {record.generalNotes && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-2">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            {t.dataCollection.generalNotes}
          </h3>
          <p className="text-xs text-slate-700 whitespace-pre-wrap">{record.generalNotes}</p>
        </div>
      )}
    </div>
  );
};
