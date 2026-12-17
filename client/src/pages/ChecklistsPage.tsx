import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle, Ban, CheckCircle2, CheckSquare, ChevronRight, ClipboardCheck,
  Eye, Loader2, Play, Plus, Search, Send, ShieldCheck, Trash2, User, X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { ChecklistTemplate, ChecklistVersion, statusText } from '../components/checklists/types';

/* ------------------------------------------------------------------ */
/*  Helpers                                                              */
/* ------------------------------------------------------------------ */
const statusCls = (s: string) => {
  if (s === 'APPROVED' || s === 'PUBLISHED')
    return 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200';
  if (s === 'PENDING_APPROVAL')
    return 'bg-amber-50 text-amber-700 ring-1 ring-amber-200';
  if (s === 'REJECTED' || s === 'RETURNED_FOR_CHANGES' || s === 'CANCELLED' || s === 'STOPPED')
    return 'bg-rose-50 text-rose-700 ring-1 ring-rose-200';
  if (s === 'COMPLETED')
    return 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200';
  if (s === 'IN_PROGRESS')
    return 'bg-blue-50 text-blue-700 ring-1 ring-blue-200';
  return 'bg-slate-100 text-slate-600 ring-1 ring-slate-200';
};

const StatusBadge: React.FC<{ value: string; labels: Record<string, string> }> = ({ value, labels }) => (
  <span className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${statusCls(value)}`}>
    {statusText(value, labels)}
  </span>
);

function displayName(user?: { fullNameEn?: string; fullNameAr?: string } | null, isRtl = false) {
  if (!user) return '—';
  return (isRtl ? user.fullNameAr || user.fullNameEn : user.fullNameEn || user.fullNameAr) || '—';
}

function clientDisplayName(client?: { nameEn?: string; nameAr?: string } | null, isRtl = false) {
  if (!client) return '—';
  return (isRtl ? client.nameAr?.trim() || client.nameEn?.trim() : client.nameEn?.trim() || client.nameAr?.trim()) || '—';
}

/* ------------------------------------------------------------------ */
/*  View / Inspect modal                                                 */
/* ------------------------------------------------------------------ */
interface InspectModalProps {
  template: any;
  onClose: () => void;
  canWrite: boolean;
  canReview: boolean;
  busy: boolean;
  onSubmit: (id: string) => Promise<boolean>;
  onEdit: (id: string) => void;
  onReview: (tpl: ChecklistTemplate) => void;
  onRun: (versionId: string) => void;
  c: Record<string, string>;
  isRtl: boolean;
}

const InspectModal: React.FC<InspectModalProps> = ({
  template, onClose, canWrite, canReview, busy, onSubmit, onEdit, onReview, onRun, c, isRtl,
}) => {
  const latest: ChecklistVersion | undefined = template.versions?.[0];
  const [selectedVersionId, setSelectedVersionId] = useState<string | undefined>(latest?.id);
  useEffect(() => setSelectedVersionId(latest?.id), [template.id, latest?.id]);
  const displayVersion: ChecklistVersion | undefined =
    template.versions?.find((v: ChecklistVersion) => v.id === selectedVersionId) ?? latest;
  const steps = displayVersion?.steps ?? [];
  const isDraftOrRejected = ['DRAFT', 'REJECTED', 'RETURNED_FOR_CHANGES'].includes(latest?.status ?? '');
  const isPending = latest?.status === 'PENDING_APPROVAL';
  const executableVersion: ChecklistVersion | undefined =
    latest && ['APPROVED', 'PUBLISHED'].includes(latest.status) ? latest : undefined;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
      dir={isRtl ? 'rtl' : 'ltr'}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <section className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl flex flex-col">
        {/* Header */}
        <header className="sticky top-0 z-10 bg-white border-b border-slate-200 px-6 py-4 flex items-start justify-between gap-4 rounded-t-2xl">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <h2 className="text-lg font-bold text-slate-900 truncate">{displayVersion?.title ?? '—'}</h2>
              <StatusBadge value={displayVersion?.status ?? ''} labels={c} />
            </div>
            <p className="text-xs text-slate-500 flex flex-wrap items-center gap-1.5">
              <bdi dir="ltr" className="font-mono font-semibold text-slate-700">{template.templateCode}</bdi>
              {displayVersion?.versionNumber && (
                <>
                  <ChevronRight size={12} className="text-slate-300" />
                  <bdi dir="ltr" className="font-mono">v{displayVersion.versionNumber}</bdi>
                </>
              )}
              <ChevronRight size={12} className="text-slate-300" />
              <span>{template.category}</span>
            </p>
          </div>
          <button onClick={onClose} className="shrink-0 rounded-lg p-1.5 hover:bg-slate-100 text-slate-500" aria-label={c.close}>
            <X size={18} />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto space-y-5 p-6">
          {/* Meta info row */}
          <div className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
            <div>
              <span className="block text-xs font-semibold text-slate-500 mb-0.5">{c.createdBy}</span>
              <span className="flex items-center gap-1.5">
                <User size={13} className="text-slate-400 shrink-0" />
                <span className="text-slate-800">{displayName(template.createdBy, isRtl)}</span>
              </span>
            </div>
            {displayVersion?.submittedBy && (
              <div>
                <span className="block text-xs font-semibold text-slate-500 mb-0.5">{c.submittedBy ?? 'Submitted by'}</span>
                <span className="text-slate-800">{displayName(displayVersion.submittedBy, isRtl)}</span>
              </div>
            )}
            {displayVersion?.reviewedBy && (
              <div>
                <span className="block text-xs font-semibold text-slate-500 mb-0.5">{c.reviewedBy}</span>
                <span className="text-slate-800">{displayName(displayVersion.reviewedBy, isRtl)}</span>
              </div>
            )}
            {displayVersion?.createdAt && (
              <div>
                <span className="block text-xs font-semibold text-slate-500 mb-0.5">{c.versionCreated ?? 'Version created'}</span>
                <span dir="ltr" className="text-slate-800">{new Date(displayVersion.createdAt).toLocaleDateString()}</span>
              </div>
            )}
          </div>

          {/* Rejection reason */}
          {(latest?.status === 'REJECTED' || latest?.status === 'RETURNED_FOR_CHANGES') && latest?.reviewerComments && (
            <div className="flex gap-3 rounded-lg bg-rose-50 border border-rose-200 p-4">
              <AlertTriangle size={18} className="shrink-0 text-rose-500 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-rose-700 mb-1">{c.rejectionReason}</p>
                <p className="text-sm text-rose-700 whitespace-pre-wrap">{latest.reviewerComments}</p>
              </div>
            </div>
          )}

          {/* Description */}
          {displayVersion?.description && (
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-4">
              <p className="text-xs font-semibold text-slate-500 mb-1">{c.description}</p>
              <p className="text-sm text-slate-700">{displayVersion.description}</p>
            </div>
          )}

          {/* Steps */}
          <div>
            <h3 className="text-sm font-bold text-slate-700 mb-3">
              {c.steps} ({steps.length})
            </h3>
            {steps.length === 0 ? (
              <p className="text-sm text-slate-400 italic">{c.empty}</p>
            ) : (
              <div className="space-y-3">
                {steps.map((s: any, idx: number) => (
                  <article key={s.id ?? idx} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="flex items-start gap-3">
                      <span
                        dir="ltr"
                        className="shrink-0 rounded-lg bg-blue-50 px-2.5 py-1 font-mono font-bold text-blue-700 text-sm"
                      >
                        {String(s.stepOrder).padStart(2, '0')}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <h4 className="font-semibold text-slate-900">{s.title}</h4>
                          <span
                            className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              s.isRequired
                                ? 'bg-blue-50 text-blue-700'
                                : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            {s.isRequired ? c.required : c.optional}
                          </span>
                        </div>
                        <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600 leading-relaxed">{s.instructions}</p>
                        {s.instructionalImages?.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {s.instructionalImages.map((im: any) => (
                              <a
                                key={im.id}
                                href={`/api/checklist-instruction-images/${im.id}`}
                                target="_blank"
                                rel="noreferrer"
                                className="group flex flex-col items-center gap-1"
                              >
                                <img
                                  className="h-20 w-28 rounded-lg border border-slate-200 object-cover group-hover:opacity-90"
                                  src={`/api/checklist-instruction-images/${im.id}`}
                                  alt={im.originalFilename}
                                />
                                <bdi dir="ltr" className="text-[10px] text-blue-700 truncate max-w-[112px]">
                                  {im.originalFilename}
                                </bdi>
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Version history */}
          {template.versions?.length > 1 && (
            <div>
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{c.versionHistory ?? 'Version History'}</h3>
              <div className="space-y-1.5">
                {template.versions.map((v: ChecklistVersion, idx: number) => (
                  <button type="button" key={v.id} onClick={() => setSelectedVersionId(v.id)} className={`flex w-full items-center gap-3 text-left text-sm ${displayVersion?.id === v.id ? 'rounded-md bg-sky-50 px-2 py-1' : ''}`}>
                    <bdi dir="ltr" className="font-mono text-slate-700 w-10 shrink-0">v{v.versionNumber}</bdi>
                    <StatusBadge value={v.status} labels={c} />
                    {idx === 0 && (
                      <span className="text-[10px] font-semibold text-sky-700 bg-sky-50 rounded-full px-2 py-0.5">
                        {c.latest ?? 'Latest'}
                      </span>
                    )}
                    {v.createdAt && (
                      <span dir="ltr" className="text-slate-400 text-xs ms-auto shrink-0">
                        {new Date(v.createdAt).toLocaleDateString()}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <footer className="sticky bottom-0 bg-white border-t border-slate-200 px-6 py-4 flex flex-wrap items-center justify-end gap-2 rounded-b-2xl">
          <button onClick={onClose} className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50">
            {c.close}
          </button>
          {canWrite && (
            <button
              onClick={() => { onClose(); onEdit(template.id); }}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              {c.edit}
            </button>
          )}
          {canWrite && executableVersion && (
            <button onClick={() => onRun(executableVersion.id)} className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800">
              <Play size={14} />{c.run}
            </button>
          )}
          {canWrite && isDraftOrRejected && (
            <button
              disabled={busy}
              onClick={async () => { const ok = await onSubmit(template.id); if (ok) onClose(); }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              <Send size={14} />
              {c.submit}
            </button>
          )}
          {canReview && isPending && (
            <button
              onClick={() => { onClose(); onReview(template as ChecklistTemplate); }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white"
            >
              <CheckCircle2 size={14} />
              {c.review}
            </button>
          )}
        </footer>
      </section>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  Main page                                                            */
/* ------------------------------------------------------------------ */
export const ChecklistsPage: React.FC = () => {
  const { t, isRtl } = useLanguage();
  const c = t.checklists;
  const { user } = useAuth();
  const navigate = useNavigate();
  const canWrite = !!user && user.role !== 'READ_ONLY';
  const canReview = !!user && ['ADMIN', 'APPROVER'].includes(user.role);

  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [templates, setTemplates] = useState<ChecklistTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<any>(null);
  const [inspecting, setInspecting] = useState(false);
  const [review, setReview] = useState<ChecklistTemplate | null>(null);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [executions, setExecutions] = useState<any[]>([]);
  const [executionsLoading, setExecutionsLoading] = useState(true);
  const [runVersionId, setRunVersionId] = useState('');
  const [runTemplateTitle, setRunTemplateTitle] = useState('');
  const [runModalOpen, setRunModalOpen] = useState(false);
  const [clients, setClients] = useState<any[]>([]);
  const [clientId, setClientId] = useState('');
  const [ticketRef, setTicketRef] = useState('');
  const [runNotes, setRunNotes] = useState('');
  const [runBusy, setRunBusy] = useState(false);
  const [runError, setRunError] = useState('');

  // Cancel & Delete execution modal states
  const [cancelTarget, setCancelTarget] = useState<any | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancellingRun, setCancellingRun] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<any | null>(null);
  const [deletingRun, setDeletingRun] = useState(false);

  /* load list */
  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set('q', query.trim());
      if (status) params.set('status', status);
      const r = await fetch(`/api/checklists/templates?${params}`, { credentials: 'include' });
      const d = await r.json();
      if (!r.ok || !d.success) throw new Error(d?.message || c.loadError);
      setTemplates(d.data || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : c.loadError);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { const timer = setTimeout(load, 220); return () => clearTimeout(timer); }, [query, status]);

  const loadExecutions = async () => {
    setExecutionsLoading(true);
    try {
      const r = await fetch('/api/checklists/executions', { credentials: 'include' });
      const d = await r.json();
      if (!r.ok || !d.success) throw new Error(d?.message || c.loadError);
      setExecutions(d.data || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : c.loadError);
    } finally {
      setExecutionsLoading(false);
    }
  };
  useEffect(() => { loadExecutions(); }, []);

  const confirmCancelRun = async () => {
    if (!cancelTarget) return;
    setCancellingRun(true);
    try {
      const r = await fetch(`/api/checklist-executions/${cancelTarget.id}/cancel`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: cancelReason.trim() || undefined }),
      });
      const d = await r.json();
      if (!r.ok || !d.success) throw new Error(d?.message || c.actionError);
      setCancelTarget(null);
      setCancelReason('');
      await loadExecutions();
    } catch (e) {
      setError(e instanceof Error ? e.message : c.actionError);
    } finally {
      setCancellingRun(false);
    }
  };

  const confirmDeleteRun = async () => {
    if (!deleteTarget) return;
    setDeletingRun(true);
    try {
      const r = await fetch(`/api/checklist-executions/${deleteTarget.id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const d = await r.json();
      if (!r.ok || !d.success) throw new Error(d?.message || c.actionError);
      setDeleteTarget(null);
      await loadExecutions();
    } catch (e) {
      setError(e instanceof Error ? e.message : c.actionError);
    } finally {
      setDeletingRun(false);
    }
  };

  const openRun = async (versionId: string, title: string) => {
    setRunVersionId(versionId);
    setRunTemplateTitle(title);
    setClientId('');
    setTicketRef('');
    setRunNotes('');
    setRunError('');
    setRunModalOpen(true);
    try {
      const r = await fetch('/api/clients?status=active', { credentials: 'include' });
      const d = await r.json();
      if (!r.ok || !d.success) throw new Error(d?.message || c.loadError);
      const clientRows = d.data?.items ?? d.data?.clients ?? d.data ?? d.clients ?? [];
      const activeClients = (Array.isArray(clientRows) ? clientRows : []).filter(
        (client: any) => client.isActive !== false || client.status === 'ACTIVE',
      );
      setClients(activeClients);
      setClientId(activeClients[0]?.id ?? '');
    } catch (e) {
      setRunError(e instanceof Error ? e.message : c.loadError);
    }
  };

  const startRun = async () => {
    if (!clientId || !runVersionId) return;
    setRunBusy(true);
    setRunError('');
    try {
      const r = await fetch(`/api/clients/${clientId}/checklist-executions`, {
        method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ templateVersionId: runVersionId, externalTicketRef: ticketRef.trim() || undefined, notes: runNotes.trim() || undefined }),
      });
      const d = await r.json();
      if (!r.ok || !d.success) throw new Error(d?.message || c.startError);
      navigate(`/checklist-executions/${d.data.id}`);
    } catch (e) {
      setRunError(e instanceof Error ? e.message : c.startError);
    } finally {
      setRunBusy(false);
    }
  };

  /* generic POST action */
  const action = async (url: string, body?: unknown): Promise<boolean> => {
    setBusy(true);
    setError('');
    try {
      const r = await fetch(url, {
        method: 'POST',
        credentials: 'include',
        ...(body ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}),
      });
      const d = await r.json();
      if (!r.ok || !d.success) throw new Error(d?.message || d?.error?.message || d?.error || c.actionError);
      await load();
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : c.actionError);
      return false;
    } finally {
      setBusy(false);
    }
  };

  /* open detail modal */
  const inspect = async (id: string) => {
    setInspecting(true);
    setError('');
    try {
      const r = await fetch(`/api/checklists/templates/${id}`, { credentials: 'include' });
      const d = await r.json();
      if (!r.ok || !d.success) throw new Error(d?.message || c.loadError);
      setSelected(d.data);
    } catch (e) {
      setError(e instanceof Error ? e.message : c.loadError);
    } finally {
      setInspecting(false);
    }
  };

  const openReview = async (id: string) => {
    setInspecting(true);
    setError('');
    try {
      const r = await fetch(`/api/checklists/templates/${id}`, { credentials: 'include' });
      const d = await r.json();
      if (!r.ok || !d.success) throw new Error(d?.message || c.loadError);
      setReview(d.data);
      setReason('');
      setReviewError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : c.loadError);
    } finally {
      setInspecting(false);
    }
  };

  const submitReview = async (decision: 'APPROVED' | 'REJECTED') => {
    if (decision === 'REJECTED' && !reason.trim()) { setReviewError(c.rejectionRequired); return; }
    if (!review) return;
    const ok = await action(
      `/api/checklists/templates/${review.id}/review`,
      { decision, ...(decision === 'REJECTED' ? { rejectionReason: reason.trim() } : {}) },
    );
    if (ok) { setReview(null); setReason(''); setReviewError(''); }
  };

  return (
    <main className="space-y-4" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* Page header */}
      <header className="flex flex-wrap items-center justify-between gap-3 bg-white px-4 py-3.5 rounded-xl border border-slate-200/80 border-t-2 border-t-emerald-600 shadow-2xs">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
            <ClipboardCheck className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 truncate">{c.libraryTitle}</h1>
            <p className="text-xs text-slate-500 truncate max-w-2xl">{c.librarySubtitle}</p>
          </div>
        </div>
        {canWrite && (
          <button
            onClick={() => navigate('/checklists/new')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700 transition-colors cursor-pointer shrink-0"
          >
            <Plus size={15} />
            {c.newTemplate}
          </button>
        )}
      </header>

      {/* Governance notice */}
      <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50/70 py-2 px-3 text-xs text-emerald-900">
        <ShieldCheck className="shrink-0 text-emerald-600" size={16} />
        <span className="truncate">{c.governance}</span>
      </div>

      {/* Error */}
      {error && (
        <div role="alert" className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700 flex items-start gap-2">
          <AlertTriangle size={15} className="shrink-0 mt-0.5 text-rose-500" />
          {error}
        </div>
      )}

      {/* Search + filter bar */}
      <div className="flex flex-wrap gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-2xs">
        <div className="relative min-w-[220px] flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 rtl:left-auto rtl:right-3" />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder={c.search}
            className="w-full rounded-lg border border-slate-200 py-1.5 pl-9 pr-3 text-xs outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 rtl:pl-3 rtl:pr-9"
          />
        </div>
        <label className="flex items-center gap-2 text-xs text-slate-600">
          <span className="whitespace-nowrap">{c.statusFilter}</span>
          <select
            value={status}
            onChange={e => setStatus(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs outline-none focus:ring-2 focus:ring-emerald-200"
          >
            <option value="">{c.allStatuses}</option>
            {['DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'REJECTED'].map(s => (
              <option key={s} value={s}>{statusText(s, c)}</option>
            ))}
          </select>
        </label>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-2xs">
        <table className="w-full min-w-[860px] text-left text-sm" style={{ direction: isRtl ? 'rtl' : 'ltr' }}>
          <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-3 py-2.5 whitespace-nowrap">{c.code}</th>
              <th className="px-3 py-2.5">{c.title}</th>
              <th className="px-3 py-2.5 whitespace-nowrap">{c.category}</th>
              <th className="px-3 py-2.5 whitespace-nowrap">{c.version}</th>
              <th className="px-3 py-2.5 whitespace-nowrap">{c.steps}</th>
              <th className="px-3 py-2.5 whitespace-nowrap">{c.status}</th>
              <th className="px-3 py-2.5 whitespace-nowrap">{c.updated}</th>
              <th className="px-3 py-2.5 whitespace-nowrap text-right rtl:text-left">{c.actions}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={8} className="py-16 text-center text-slate-500">
                  <Loader2 className="mx-auto mb-2 animate-spin" size={24} />
                  {c.loading}
                </td>
              </tr>
            ) : templates.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-16 text-center text-slate-500">
                  <ClipboardCheck className="mx-auto mb-2 text-slate-300" size={28} />
                  {c.noTemplates}
                </td>
              </tr>
            ) : (
              templates.map(item => {
                const latest = item.latestVersion ?? item.versions?.[0];
                const executableVersion = latest && ['APPROVED', 'PUBLISHED'].includes(latest.status) ? latest : undefined;
                const isItemPending = latest?.status === 'PENDING_APPROVAL';
                const isItemDraftOrRejected = ['DRAFT', 'REJECTED', 'RETURNED_FOR_CHANGES'].includes(latest?.status ?? '');
                return (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-3 py-2.5">
                      <bdi dir="ltr" className="font-mono text-xs font-semibold text-slate-700 whitespace-nowrap">{item.templateCode}</bdi>
                    </td>
                    <td className="min-w-[240px] md:min-w-[300px] whitespace-normal leading-snug px-3 py-2.5 font-medium text-slate-900">
                      {latest?.title ?? '—'}
                    </td>
                    <td className="px-3 py-2.5 text-slate-600 whitespace-nowrap">{item.category}</td>
                    <td className="px-3 py-2.5">
                      <bdi dir="ltr" className="font-mono text-xs text-slate-600 whitespace-nowrap">
                        {latest?.versionNumber ? `v${latest.versionNumber}` : '—'}
                      </bdi>
                    </td>
                    <td className="px-3 py-2.5 text-center font-semibold text-slate-700">
                      {item.stepCount ?? latest?._count?.steps ?? 0}
                    </td>
                    <td className="px-3 py-2.5">
                      <StatusBadge value={item.status} labels={c} />
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-xs text-slate-500">
                      {new Date(item.updatedAt).toLocaleDateString()}
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center justify-end gap-1.5 whitespace-nowrap rtl:justify-start">
                        {/* View */}
                        <button
                          onClick={() => inspect(item.id)}
                          disabled={inspecting}
                          className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-50 whitespace-nowrap"
                        >
                          <Eye size={12} />
                          {c.view}
                        </button>
                        {canWrite && executableVersion && (
                          <button onClick={() => openRun(executableVersion.id, executableVersion.title)} className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 whitespace-nowrap">
                            <Play size={12} />{c.run}
                          </button>
                        )}
                        {/* Edit */}
                        {canWrite && (
                          <Link
                            to={`/checklists/${item.id}/edit`}
                            className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200 whitespace-nowrap"
                          >
                            {c.edit}
                          </Link>
                        )}
                        {/* Submit */}
                        {canWrite && isItemDraftOrRejected && (
                          <button
                            disabled={busy}
                            onClick={() => action(`/api/checklists/templates/${item.id}/submit`)}
                            className="inline-flex items-center gap-1 rounded-lg bg-sky-700 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-sky-800 disabled:opacity-50 whitespace-nowrap"
                          >
                            <Send size={11} />
                            {c.submit}
                          </button>
                        )}
                        {/* Review */}
                        {canReview && isItemPending && (
                          <button
                            onClick={() => openReview(item.id)}
                            className="rounded-lg bg-indigo-100 px-2.5 py-1.5 text-xs font-semibold text-indigo-800 hover:bg-indigo-200 whitespace-nowrap"
                          >
                            {c.review}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Inspect detail modal */}
      {selected && (
        <InspectModal
          template={selected}
          onClose={() => setSelected(null)}
          canWrite={canWrite}
          canReview={canReview}
          busy={busy}
          onSubmit={(id) => action(`/api/checklists/templates/${id}/submit`)}
          onEdit={(id) => navigate(`/checklists/${id}/edit`)}
          onReview={(tpl) => { setReview(tpl); setReason(''); setReviewError(''); }}
          onRun={(versionId) => openRun(versionId, selected.versions?.find((v: ChecklistVersion) => v.id === versionId)?.title ?? '')}
          c={c}
          isRtl={isRtl}
        />
      )}

      <section className="space-y-3">
        <header>
          <h2 className="text-lg font-bold text-slate-900">{c.recentExecutions}</h2>
          <p className="mt-1 text-sm text-slate-500">{c.recentExecutionsHint}</p>
        </header>
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[1000px] text-left text-sm" style={{ direction: isRtl ? 'rtl' : 'ltr' }}>
            <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wide text-slate-500"><tr>
              {[c.client, c.template, c.technician, c.progress, c.status, c.actions].map(label => <th key={label} className="px-4 py-3">{label}</th>)}
            </tr></thead>
            <tbody className="divide-y divide-slate-100">
              {executionsLoading ? <tr><td colSpan={6} className="py-10 text-center text-slate-500"><Loader2 className="mx-auto mb-2 animate-spin" size={22} />{c.loading}</td></tr>
                : executions.length === 0 ? <tr><td colSpan={6} className="py-10 text-center text-slate-500">{c.noRecentExecutions}</td></tr>
                  : executions.slice(0, 10).map(run => {
                    const isOwnerOrAdmin = !!user && (user.role === 'ADMIN' || run.executedBy?.id === user.id);
                    const canManageThis = canWrite && isOwnerOrAdmin;
                    const canCancelThis = canManageThis && run.status === 'IN_PROGRESS';
                    const canDeleteThis = canManageThis && run.status !== 'COMPLETED';
                    return (
                      <tr key={run.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3"><div className="font-medium text-slate-900">{clientDisplayName(run.client, isRtl)}</div><bdi dir="ltr" className="font-mono text-xs text-slate-500">{run.client.code}</bdi></td>
                        <td className="min-w-[240px] md:min-w-[300px] whitespace-normal leading-snug px-4 py-3"><div className="font-medium text-slate-900">{run.templateVersion.title}</div><bdi dir="ltr" className="font-mono text-xs text-slate-500 whitespace-nowrap">{run.templateVersion.template.templateCode} · v{run.templateVersion.versionNumber}</bdi></td>
                        <td className="px-4 py-3">{isRtl ? run.executedBy.fullNameAr || run.executedBy.fullNameEn : run.executedBy.fullNameEn || run.executedBy.fullNameAr}</td>
                        <td className="px-4 py-3"><span dir="ltr">{run.completedStepCount || 0} / {run.totalStepCount || 0}</span></td>
                        <td className="px-4 py-3"><StatusBadge value={run.status} labels={c} /></td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              onClick={() => navigate(`/checklist-executions/${run.id}`)}
                              className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-100 whitespace-nowrap"
                            >
                              {run.status === 'IN_PROGRESS' && canManageThis ? c.continue : c.open}
                            </button>
                            {canCancelThis && (
                              <button
                                onClick={() => { setCancelTarget(run); setCancelReason(''); }}
                                className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-800 hover:bg-amber-100 whitespace-nowrap"
                                title={c.cancelExecution}
                              >
                                <Ban size={12} />
                                {c.cancel}
                              </button>
                            )}
                            {canDeleteThis && (
                              <button
                                onClick={() => setDeleteTarget(run)}
                                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100 whitespace-nowrap"
                                title={c.deleteRun}
                              >
                                <Trash2 size={12} />
                                {c.delete}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
            </tbody>
          </table>
        </div>
      </section>

      {runModalOpen && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4" dir={isRtl ? 'rtl' : 'ltr'}>
        <section className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
          <div className="mb-4 flex items-start justify-between gap-3"><div><h2 className="text-lg font-bold text-slate-900">{c.startTitle}</h2><p className="mt-1 text-sm text-slate-600">{runTemplateTitle}</p></div><button onClick={() => setRunModalOpen(false)} aria-label={c.close} className="rounded p-1 text-slate-500 hover:bg-slate-100"><X size={18} /></button></div>
          {runError && <p role="alert" className="mb-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{runError}</p>}
          <label className="mb-1 block text-sm font-semibold text-slate-700">{c.selectClient}</label>
          <select value={clientId} onChange={e => setClientId(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2.5" disabled={!clients.length}>
            <option value="">{clients.length ? c.selectClient : c.noActiveClients}</option>
            {clients.map(client => <option key={client.id} value={client.id}>{clientDisplayName(client, isRtl)} · {client.code}</option>)}
          </select>
          <label className="mb-1 mt-4 block text-sm font-semibold text-slate-700">{c.ticket}</label><input dir="ltr" value={ticketRef} onChange={e => setTicketRef(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2.5" />
          <label className="mb-1 mt-4 block text-sm font-semibold text-slate-700">{c.runNotes}</label><textarea value={runNotes} onChange={e => setRunNotes(e.target.value)} rows={3} className="w-full rounded-lg border border-slate-200 px-3 py-2.5" />
          <div className="mt-5 flex justify-end gap-2"><button onClick={() => setRunModalOpen(false)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm">{c.cancel}</button><button disabled={!clientId || runBusy} onClick={startRun} className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"><Play size={14} />{runBusy ? c.starting : c.startRun}</button></div>
        </section>
      </div>}

      {/* Review modal */}
      {review && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
          dir={isRtl ? 'rtl' : 'ltr'}
        >
          <section className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-start justify-between gap-3">
              <div>
                <h2 className="font-bold text-slate-900">{c.approvalTitle}</h2>
                <p className="mt-1 text-sm text-slate-500">
                  {review.versions?.[0]?.title}
                  {' · '}
                  <bdi dir="ltr" className="font-mono">{review.templateCode}</bdi>
                </p>
              </div>
              <StatusBadge value={review.versions?.[0]?.status ?? ''} labels={c} />
              <button onClick={() => setReview(null)} className="text-slate-400 hover:text-slate-600" aria-label={c.close}>
                <X size={20} />
              </button>
            </div>
            {review.versions?.[0]?.description && (
              <p className="mb-3 whitespace-pre-wrap text-sm text-slate-600">{review.versions[0].description}</p>
            )}
            <div className="mb-4 max-h-64 space-y-2 overflow-y-auto rounded-lg border border-slate-200 p-3">
              {(review.versions?.[0]?.steps ?? []).map((step, index) => (
                <article key={step.id ?? index} className="rounded-md bg-slate-50 p-3">
                  <p className="text-sm font-semibold text-slate-800">{step.stepOrder}. {step.title} {!step.isRequired && <span className="font-normal text-slate-500">({c.optional})</span>}</p>
                  <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">{step.instructions}</p>
                </article>
              ))}
            </div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">{c.rejectionReason}</label>
            <textarea
              value={reason}
              onChange={e => setReason(e.target.value)}
              rows={4}
              className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:ring-2 focus:ring-sky-200 resize-none"
              placeholder={c.rejectionRequired}
            />
            {reviewError && <p className="mt-2 text-sm text-rose-600">{reviewError}</p>}
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setReview(null)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50">
                {c.cancel}
              </button>
              <button
                disabled={busy}
                onClick={() => submitReview('REJECTED')}
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
              >
                {c.reject}
              </button>
              <button
                disabled={busy}
                onClick={() => submitReview('APPROVED')}
                className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
              >
                {c.approve}
              </button>
            </div>
          </section>
        </div>
      )}
      {/* Cancel Execution Confirmation Modal */}
      {cancelTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4" dir={isRtl ? 'rtl' : 'ltr'}>
          <section className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 text-amber-600">
                <Ban size={20} />
                <h2 className="text-lg font-bold text-slate-900">{c.cancelExecutionTitle}</h2>
              </div>
              <button onClick={() => setCancelTarget(null)} aria-label={c.close} className="rounded p-1 text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </div>
            <p className="text-sm text-slate-600 mb-4">{c.cancelExecutionConfirm}</p>
            <label className="mb-1 block text-xs font-semibold text-slate-700">{c.cancelReasonLabel}</label>
            <textarea
              value={cancelReason}
              onChange={e => setCancelReason(e.target.value)}
              rows={3}
              placeholder={c.cancelReasonPlaceholder}
              className="w-full rounded-xl border border-slate-200 p-2.5 text-sm outline-none focus:ring-2 focus:ring-amber-200 resize-none"
            />
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                disabled={cancellingRun}
                onClick={() => setCancelTarget(null)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50"
              >
                {c.cancel}
              </button>
              <button
                type="button"
                disabled={cancellingRun}
                onClick={confirmCancelRun}
                className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
              >
                {cancellingRun ? <Loader2 size={14} className="animate-spin" /> : null}
                {cancellingRun ? c.cancelling : c.confirmCancel}
              </button>
            </div>
          </section>
        </div>
      )}

      {/* Delete Execution Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4" dir={isRtl ? 'rtl' : 'ltr'}>
          <section className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 text-rose-600">
                <Trash2 size={20} />
                <h2 className="text-lg font-bold text-slate-900">{c.deleteRunTitle}</h2>
              </div>
              <button onClick={() => setDeleteTarget(null)} aria-label={c.close} className="rounded p-1 text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </div>
            <p className="text-sm text-slate-600 mb-5">{c.deleteRunConfirm}</p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                disabled={deletingRun}
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50"
              >
                {c.cancel}
              </button>
              <button
                type="button"
                disabled={deletingRun}
                onClick={confirmDeleteRun}
                className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
              >
                {deletingRun ? <Loader2 size={14} className="animate-spin" /> : null}
                {deletingRun ? c.deleting : c.confirmDelete}
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
};
