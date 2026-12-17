import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Ban, ClipboardCheck, Loader2, Play, Plus, Trash2, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { ChecklistExecution, ChecklistTemplate } from './types';

interface Props {
  clientId: string;
  clientName: string;
  clientCode: string;
  onCountUpdate: (count: number) => void;
}

const errText = (d: any, f: string) => d?.message || d?.error?.message || d?.error || f;

export const ClientChecklistsTab: React.FC<Props> = ({ clientId, clientName, clientCode, onCountUpdate }) => {
  const { t, isRtl } = useLanguage();
  const c = t.checklists;
  const { user } = useAuth();
  const nav = useNavigate();
  const canWrite = !!user && user.role !== 'READ_ONLY';

  const [runs, setRuns] = useState<ChecklistExecution[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const [templates, setTemplates] = useState<ChecklistTemplate[]>([]);
  const [templateId, setTemplateId] = useState('');
  const [ticket, setTicket] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  // Quick Cancel & Delete states
  const [cancelTarget, setCancelTarget] = useState<ChecklistExecution | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancellingRun, setCancellingRun] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ChecklistExecution | null>(null);
  const [deletingRun, setDeletingRun] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const r = await fetch(`/api/clients/${clientId}/checklist-executions`, { credentials: 'include' });
      const d = await r.json();
      if (!r.ok || !d.success) throw new Error(errText(d, c.loadError));
      const list = d.data || [];
      setRuns(list);
      onCountUpdate(list.length);
    } catch (e) {
      setError(e instanceof Error ? e.message : c.loadError);
    } finally {
      setLoading(false);
    }
  }, [clientId, c.loadError, onCountUpdate]);

  useEffect(() => { load(); }, [load]);

  const openStart = async () => {
    setOpen(true);
    setError('');
    try {
      const r = await fetch('/api/checklists/templates', { credentials: 'include' });
      const d = await r.json();
      if (!r.ok || !d.success) throw new Error(errText(d, c.loadError));
      const executable = (d.data || []).filter((x: ChecklistTemplate) => {
        const latest = x.latestVersion ?? x.versions?.[0];
        return ['APPROVED', 'PUBLISHED'].includes(latest?.status || '');
      });
      setTemplates(executable);
      const firstLatest = executable[0]?.latestVersion ?? executable[0]?.versions?.[0];
      setTemplateId(firstLatest?.id || '');
    } catch (e) {
      setError(e instanceof Error ? e.message : c.loadError);
    }
  };

  const start = async () => {
    if (!templateId) return;
    setSaving(true);
    setError('');
    try {
      const r = await fetch(`/api/clients/${clientId}/checklist-executions`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          templateVersionId: templateId,
          externalTicketRef: ticket.trim() || undefined,
          notes: notes.trim() || undefined,
        }),
      });
      const d = await r.json();
      if (!r.ok || !d.success) throw new Error(errText(d, c.startError));
      setOpen(false);
      nav(`/checklist-executions/${d.data.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : c.startError);
    } finally {
      setSaving(false);
    }
  };

  const confirmCancel = async () => {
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
      if (!r.ok || !d.success) throw new Error(errText(d, c.actionError));
      setCancelTarget(null);
      setCancelReason('');
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : c.actionError);
    } finally {
      setCancellingRun(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeletingRun(true);
    try {
      const r = await fetch(`/api/checklist-executions/${deleteTarget.id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const d = await r.json();
      if (!r.ok || !d.success) throw new Error(errText(d, c.actionError));
      setDeleteTarget(null);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : c.actionError);
    } finally {
      setDeletingRun(false);
    }
  };

  return (
    <section className="space-y-4" dir={isRtl ? 'rtl' : 'ltr'}>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">{c.executionsTitle}</h2>
          <p className="mt-1 text-xs text-slate-500">{clientName} · <bdi dir="ltr">{clientCode}</bdi></p>
        </div>
        {canWrite && (
          <button
            onClick={openStart}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-sky-800 transition-colors"
          >
            <Plus size={16} />{c.start}
          </button>
        )}
      </header>

      {error && !open && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[760px] text-left text-sm" style={{ direction: isRtl ? 'rtl' : 'ltr' }}>
          <thead className="bg-slate-50 text-xs font-bold text-slate-500">
            <tr>
              {[c.template, c.versionLabel, c.status, c.progress, c.started, c.actions].map(v => (
                <th key={v} className="px-4 py-3">{v}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr><td colSpan={6} className="py-12 text-center text-slate-500"><Loader2 className="mx-auto mb-2 animate-spin" />{t.common.loading}</td></tr>
            ) : runs.length === 0 ? (
              <tr><td colSpan={6} className="py-12 text-center text-slate-500"><ClipboardCheck className="mx-auto mb-2 text-slate-300" />{c.noExecutions}</td></tr>
            ) : (
              runs.map(run => {
                const isCompleted = run.status === 'COMPLETED';
                const isCancelled = run.status === 'CANCELLED' || run.status === 'STOPPED';
                const isOwnerOrAdmin = !!user && (user.role === 'ADMIN' || run.executedBy?.id === user.id);
                const canManageThis = canWrite && isOwnerOrAdmin;
                const canCancelThis = canManageThis && run.status === 'IN_PROGRESS';
                const canDeleteThis = canManageThis && !isCompleted;

                return (
                  <tr key={run.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="min-w-[240px] md:min-w-[300px] whitespace-normal leading-snug px-4 py-3">
                      <div className="font-semibold text-slate-900">{run.templateVersion.title}</div>
                      <bdi dir="ltr" className="text-xs font-mono text-slate-500">{run.templateVersion.template.templateCode}</bdi>
                    </td>
                    <td className="px-4 py-3 font-mono">
                      <bdi dir="ltr">v{run.templateVersion.versionNumber}</bdi>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        isCompleted
                          ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                          : isCancelled
                          ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
                          : 'bg-blue-50 text-blue-700 ring-1 ring-blue-200'
                      }`}>
                        {isCompleted ? c.completed : isCancelled ? (c.cancelled || 'Cancelled') : c.inProgress}
                      </span>
                    </td>
                    <td className="px-4 py-3"><span dir="ltr">{run.completedStepCount || 0} / {run.totalStepCount || 0}</span></td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-500">{new Date(run.startedAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          onClick={() => nav(`/checklist-executions/${run.id}`)}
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
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Start Checklist Modal */}
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4" dir={isRtl ? 'rtl' : 'ltr'}>
          <section className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <h2 className="mb-4 text-lg font-bold">{c.startTitle}</h2>
            {error && <p role="alert" className="mb-3 text-sm text-rose-600">{error}</p>}
            <label className="mb-1 block text-sm font-semibold">{c.selectTemplate}</label>
            {templates.length ? (
              <select value={templateId} onChange={e => setTemplateId(e.target.value)} className="w-full rounded-lg border px-3 py-2.5">
                {templates.map(tpl => {
                  const latest = tpl.latestVersion ?? tpl.versions?.[0];
                  if (!latest) return null;
                  return (
                    <option key={latest.id} value={latest.id}>
                      {latest.title} · {tpl.templateCode} · v{latest.versionNumber}
                    </option>
                  );
                })}
              </select>
            ) : (
              <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-500">{c.noApproved}</p>
            )}
            <label className="mb-1 mt-4 block text-sm font-semibold">{c.ticket}</label>
            <input dir="ltr" value={ticket} onChange={e => setTicket(e.target.value)} className="w-full rounded-lg border px-3 py-2.5" />
            <label className="mb-1 mt-4 block text-sm font-semibold">{c.runNotes}</label>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3} className="w-full rounded-lg border px-3 py-2.5" />
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setOpen(false)} className="rounded-lg border px-4 py-2 text-sm">{t.common.cancel}</button>
              <button disabled={!templateId || saving} onClick={start} className="inline-flex items-center gap-2 rounded-lg bg-sky-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
                <Play size={14} />{saving ? c.starting : c.startRun}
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
                onClick={confirmCancel}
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
                onClick={confirmDelete}
                className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
              >
                {deletingRun ? <Loader2 size={14} className="animate-spin" /> : null}
                {deletingRun ? c.deleting : c.confirmDelete}
              </button>
            </div>
          </section>
        </div>
      )}
    </section>
  );
};
