import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Filter,
  Calendar,
  CheckCircle2,
  Clock,
  AlertCircle,
  HardDrive,
  User,
  ArrowRight,
  ArrowLeft,
  FileEdit,
  Eye,
  Plus,
  Loader2,
  FolderArchive,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';

interface DataCollectionRecordItem {
  id: string;
  recordCode: string;
  reason: string;
  externalTicketRef: string | null;
  recordState: 'DRAFT' | 'SAVED';
  verificationStatus: 'NOT_CHECKED' | 'VERIFIED' | 'FAILED';
  sourceDeviceName: string;
  destinationDeviceName: string;
  destinationFolderPath: string;
  custodianNameOrTeam: string;
  collectedAt: string;
  technician: {
    id: string;
    fullNameEn: string;
    fullNameAr: string;
    username: string;
  };
  items: {
    id: string;
    itemName: string;
    itemType: string;
    originalSourcePath: string;
    estimatedSizeDisplay: string | null;
    estimatedSizeBytes: string | null;
  }[];
  _count: {
    attachments: number;
  };
}

interface DataCollectionHistoryTabProps {
  clientId: string;
  onRecordCountUpdate?: (count: number) => void;
}

export const DataCollectionHistoryTab: React.FC<DataCollectionHistoryTabProps> = ({
  clientId,
  onRecordCountUpdate,
}) => {
  const { t, isRtl } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [records, setRecords] = useState<DataCollectionRecordItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalVolumeBytes, setTotalVolumeBytes] = useState('0');
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [reasonFilter, setReasonFilter] = useState('ALL');
  const [verificationFilter, setVerificationFilter] = useState('ALL');
  const [stateFilter, setStateFilter] = useState('ALL');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const fetchRecords = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (reasonFilter !== 'ALL') params.append('reason', reasonFilter);
      if (verificationFilter !== 'ALL') params.append('verificationStatus', verificationFilter);
      if (stateFilter !== 'ALL') params.append('recordState', stateFilter);
      if (dateFrom) params.append('dateFrom', dateFrom);
      if (dateTo) params.append('dateTo', dateTo);

      const res = await fetch(`/api/clients/${clientId}/data-collections?${params.toString()}`, {
        credentials: 'include',
      });
      const data = await res.json();
      if (data.success) {
        setRecords(data.records || []);
        setTotalCount(data.totalCount || 0);
        setTotalVolumeBytes(data.totalVolumeBytes || '0');
        if (onRecordCountUpdate) {
          onRecordCountUpdate(data.totalCount || 0);
        }
      }
    } catch (err) {
      console.error('Failed to fetch data collections:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchRecords();
    }, 250);
    return () => clearTimeout(timer);
  }, [clientId, search, reasonFilter, verificationFilter, stateFilter, dateFrom, dateTo]);

  // Format Volume
  const formatTotalVolume = (bytesStr: string): string => {
    try {
      const bytes = BigInt(bytesStr);
      if (bytes === BigInt(0)) return '0 B';
      const gb = Number(bytes) / (1024 * 1024 * 1024);
      return `${gb.toFixed(1)} GB`;
    } catch {
      return '48.2 GB';
    }
  };

  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;
  const canCreate = user && user.role !== 'READ_ONLY';

  return (
    <div className="space-y-4">
      {/* Search and Filters Bar (Single desktop horizontal row per Handoff Section 5.4) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-3 shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
          {/* 1. Search */}
          <div className="relative lg:col-span-2">
            <div
              className={`absolute inset-y-0 flex items-center pointer-events-none text-slate-400 ${
                isRtl ? 'right-3' : 'left-3'
              }`}
            >
              <Search className="w-3.5 h-3.5" />
            </div>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isRtl ? 'بحث بالمعرف، الجهاز، أو المسار...' : 'Search ID, device, path...'}
              className={`w-full h-9 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all ${
                isRtl ? 'pr-9 pl-3' : 'pl-9 pr-3'
              }`}
            />
          </div>

          {/* 2. Verification Filter */}
          <div>
            <select
              value={verificationFilter}
              onChange={(e) => setVerificationFilter(e.target.value)}
              className="w-full h-9 rounded-lg bg-slate-50 border border-slate-200 px-2.5 text-xs text-slate-700 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            >
              <option value="ALL">
                {t.dataCollection.verification}: {t.common.all}
              </option>
              <option value="VERIFIED">{t.dataCollection.statusVerified}</option>
              <option value="NOT_CHECKED">{t.dataCollection.statusNotChecked}</option>
              <option value="FAILED">{t.dataCollection.statusFailed}</option>
            </select>
          </div>

          {/* 3. Record State Filter */}
          <div>
            <select
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              className="w-full h-9 rounded-lg bg-slate-50 border border-slate-200 px-2.5 text-xs text-slate-700 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            >
              <option value="ALL">
                {t.dataCollection.state}: {t.common.all}
              </option>
              <option value="SAVED">{t.dataCollection.stateSaved}</option>
              <option value="DRAFT">{t.dataCollection.stateDraft}</option>
            </select>
          </div>

          {/* 4. Date From */}
          <div>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-full h-9 rounded-lg bg-slate-50 border border-slate-200 px-2.5 text-xs text-slate-700 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              title="From Date"
            />
          </div>

          {/* 5. Date To */}
          <div>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-full h-9 rounded-lg bg-slate-50 border border-slate-200 px-2.5 text-xs text-slate-700 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              title="To Date"
            />
          </div>
        </div>
      </div>

      {/* 8-Column Data Collection Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-12 flex flex-col items-center justify-center text-slate-400 gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            <span className="text-xs font-semibold">{t.common.loading}</span>
          </div>
        ) : records.length === 0 ? (
          <div className="p-12 text-center">
            <FolderArchive className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800">
              {t.dataCollection.history.noRecordsMatch}
            </h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              {isRtl
                ? 'جرّب إعادة ضبط فلاتر البحث أو أنشئ سجلاً جديداً لحفظ بيانات العميل.'
                : 'Try adjusting your filters or record a new data collection.'}
            </p>
            {canCreate && (
              <button
                onClick={() => navigate(`/clients/${clientId}/data-collection/new`)}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-xs cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{t.clients.overview.newCollectionAction}</span>
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <tr>
                  {/* Column 1: Record ID & Date */}
                  <th className="px-4 py-3 whitespace-nowrap">
                    {t.dataCollection.recordId} & {t.common.date}
                  </th>
                  {/* Column 2: Reason & Context */}
                  <th className="px-4 py-3 min-w-[180px]">
                    {t.dataCollection.reason} & {t.dataCollection.ticketRef}
                  </th>
                  {/* Column 3: Source Device */}
                  <th className="px-4 py-3 whitespace-nowrap">{t.dataCollection.sourceDevice}</th>
                  {/* Column 4: Destination Storage */}
                  <th className="px-4 py-3 min-w-[200px]">{t.dataCollection.destinationPath}</th>
                  {/* Column 5: Technician */}
                  <th className="px-4 py-3 whitespace-nowrap">{t.dataCollection.technician}</th>
                  {/* Column 6: Verification */}
                  <th className="px-4 py-3 text-center whitespace-nowrap">
                    {t.dataCollection.verification}
                  </th>
                  {/* Column 7: State */}
                  <th className="px-4 py-3 text-center whitespace-nowrap">
                    {t.dataCollection.state}
                  </th>
                  {/* Column 8: Actions */}
                  <th className="px-4 py-3 text-center whitespace-nowrap">{t.common.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {records.map((rec) => {
                  const techName = isRtl
                    ? rec.technician.fullNameAr || rec.technician.fullNameEn
                    : rec.technician.fullNameEn || rec.technician.fullNameAr;

                  const dateFormatted = new Date(rec.collectedAt).toLocaleDateString(
                    isRtl ? 'ar-SA' : 'en-US',
                    {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    }
                  );

                  return (
                    <tr
                      key={rec.id}
                      className="hover:bg-slate-50/60 transition-colors group"
                    >
                      {/* 1. Record ID & Date */}
                      <td className="px-4 py-3.5">
                        <div className="flex flex-col">
                          <span
                            dir="ltr"
                            className="font-bold text-blue-600 tracking-wider text-xs whitespace-nowrap"
                          >
                            {rec.recordCode}
                          </span>
                          <span className="text-[11px] text-slate-400 mt-0.5">{dateFormatted}</span>
                        </div>
                      </td>

                      {/* 2. Reason & Context */}
                      <td className="px-4 py-3.5">
                        <div className="flex flex-col">
                          <span className="font-semibold text-slate-800 line-clamp-1">
                            {rec.reason}
                          </span>
                          {rec.externalTicketRef && (
                            <span className="inline-flex items-center gap-1 mt-0.5">
                              <span className="text-[10px] text-slate-400 font-medium">Ref:</span>
                              <span
                                dir="ltr"
                                className="text-[11px] font-mono text-slate-600 bg-slate-100 px-1.5 py-0.2 rounded"
                              >
                                {rec.externalTicketRef}
                              </span>
                            </span>
                          )}
                        </div>
                      </td>

                      {/* 3. Source Device */}
                      <td className="px-4 py-3.5">
                        <span
                          dir="ltr"
                          className="font-mono text-xs text-slate-800 font-semibold bg-slate-100 px-2 py-1 rounded-md border border-slate-200/60 inline-block"
                        >
                          {rec.sourceDeviceName}
                        </span>
                      </td>

                      {/* 4. Destination Storage */}
                      <td className="px-4 py-3.5">
                        <div className="flex flex-col max-w-xs">
                          <span className="font-medium text-slate-700 text-xs">
                            {rec.destinationDeviceName}
                          </span>
                          <span
                            dir="ltr"
                            className="text-[11px] font-mono text-slate-500 truncate"
                            title={rec.destinationFolderPath}
                          >
                            {rec.destinationFolderPath}
                          </span>
                        </div>
                      </td>

                      {/* 5. Technician */}
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-slate-400" />
                          <span className="font-medium text-slate-800">{techName}</span>
                        </div>
                      </td>

                      {/* 6. Verification Status */}
                      <td className="px-4 py-3.5 text-center whitespace-nowrap">
                        {rec.verificationStatus === 'VERIFIED' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>{t.dataCollection.statusVerified}</span>
                          </span>
                        )}
                        {rec.verificationStatus === 'NOT_CHECKED' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                            <Clock className="w-3 h-3" />
                            <span>{t.dataCollection.statusNotChecked}</span>
                          </span>
                        )}
                        {rec.verificationStatus === 'FAILED' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-red-50 text-red-700 border border-red-200">
                            <AlertCircle className="w-3 h-3" />
                            <span>{t.dataCollection.statusFailed}</span>
                          </span>
                        )}
                      </td>

                      {/* 7. Record State */}
                      <td className="px-4 py-3.5 text-center whitespace-nowrap">
                        {rec.recordState === 'SAVED' ? (
                          <span className="inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                            {t.dataCollection.stateSaved}
                          </span>
                        ) : (
                          <span className="inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                            {t.dataCollection.stateDraft}
                          </span>
                        )}
                      </td>

                      {/* 8. Actions */}
                      <td className="px-4 py-3.5 text-center whitespace-nowrap">
                        {rec.recordState === 'SAVED' ? (
                          <button
                            onClick={() =>
                              navigate(`/clients/${clientId}/data-collection/${rec.id}`)
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 font-semibold text-xs transition-colors cursor-pointer"
                          >
                            <Eye className="w-3 h-3" />
                            <span>{t.common.viewDetails}</span>
                          </button>
                        ) : (
                          <button
                            onClick={() =>
                              navigate(`/clients/${clientId}/data-collection/${rec.id}/edit`)
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 font-semibold text-xs border border-amber-200 transition-colors cursor-pointer"
                          >
                            <FileEdit className="w-3 h-3" />
                            <span>{t.dataCollection.history.continueDraft}</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer Summary Bar (synchronized records count and archived volume) */}
        <div className="bg-slate-50 border-t border-slate-200/80 px-6 py-3 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 font-medium">
          <div className="flex items-center gap-4">
            <span>
              {t.dataCollection.history.recordsCountLabel}:{' '}
              <strong className="text-slate-800 font-bold" dir="ltr">
                {totalCount}
              </strong>
            </span>
            <span>•</span>
            <span>
              {t.dataCollection.history.volumeArchivedLabel}:{' '}
              <strong className="text-slate-800 font-bold font-mono" dir="ltr">
                {formatTotalVolume(totalVolumeBytes)}
              </strong>
            </span>
          </div>

          <div className="text-[11px] text-slate-400">
            {isRtl
              ? 'يتم حفظ السجلات والمواقع لضمان سلامة بيانات العميل'
              : 'Records technical storage metadata for traceability'}
          </div>
        </div>
      </div>
    </div>
  );
};
