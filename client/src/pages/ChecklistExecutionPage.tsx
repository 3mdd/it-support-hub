import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle, ArrowLeft, Ban, Check, FileText,
  Image, Loader2, Paperclip, ShieldCheck, Trash2, X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { ChecklistExecution, ChecklistImage, ChecklistStep, ExecutionStep } from '../components/checklists/types';

const errText = (d: any, f: string) => d?.message || d?.error?.message || d?.error || f;

export const ChecklistExecutionPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const nav = useNavigate();
  const { t, isRtl } = useLanguage();
  const c = t.checklists;
  const { user } = useAuth();
  const canWrite = !!user && user.role !== 'READ_ONLY';

  const [run, setRun] = useState<ChecklistExecution | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [incomplete, setIncomplete] = useState<any[]>([]);
  const [busyStep, setBusyStep] = useState('');
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [savingComplete, setSavingComplete] = useState(false);
  const [uploading, setUploading] = useState('');
  const [instructionImages, setInstructionImages] = useState<Record<string, ChecklistImage[]>>({});

  // Cancel & Delete modal states
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    if (!id) return;
    setLoading(true);
    setError('');
    try {
      const r = await fetch(`/api/checklist-executions/${id}`, { credentials: 'include' });
      const d = await r.json();
      if (!r.ok || !d.success) throw new Error(errText(d, c.executionLoadError));
      const execution = d.data;
      setRun(execution);
      setNotes(Object.fromEntries((execution.executionSteps || []).map((s: ExecutionStep) => [s.id, s.technicianNotes || ''])));

      const tplId = execution.templateVersion?.template?.id || execution.templateVersion?.templateId;
      if (tplId) {
        const tr = await fetch(`/api/checklists/templates/${tplId}`, { credentials: 'include' });
        const td = await tr.json();
        if (tr.ok && td.success) {
          const version = td.data.versions?.find((v: any) => v.id === execution.templateVersionId) || td.data.versions?.[0];
          const byStep: Record<string, ChecklistImage[]> = {};
          for (const step of execution.executionSteps as ExecutionStep[]) {
            const original = (version?.steps || []).find((s: ChecklistStep) => s.id === step.templateStepId);
            byStep[step.id] = original?.instructionalImages || [];
          }
          setInstructionImages(byStep);
        }
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : c.executionLoadError);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  const steps = run?.executionSteps || [];
  const completed = steps.filter(s => s.status === 'COMPLETED').length;
  const pct = steps.length ? Math.round((completed / steps.length) * 100) : 0;
  const isCompleted = run?.status === 'COMPLETED';
  const isCancelled = run?.status === 'CANCELLED' || run?.status === 'STOPPED';
  const isLocked = isCompleted || isCancelled;
  const isOwner = !!user?.id && run?.executedBy?.id === user.id;
  const isAdmin = user?.role === 'ADMIN';
  const canManageExecution = canWrite && (isOwner || isAdmin);
  const starterName = run
    ? (isRtl ? (run.executedBy.fullNameAr || run.executedBy.fullNameEn) : (run.executedBy.fullNameEn || run.executedBy.fullNameAr))
    : '';

  const canCancel = canManageExecution && run?.status === 'IN_PROGRESS';
  const canDelete = canManageExecution && !isCompleted;

  const flushDirtyNotes = async () => {
    if (!id || !run || !canManageExecution || isLocked) return;
    const dirtySteps = (run.executionSteps || []).filter(
      s => (notes[s.id] ?? '') !== (s.technicianNotes ?? '')
    );
    for (const s of dirtySteps) {
      const r = await fetch(`/api/checklist-executions/${id}/steps/${s.id}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ technicianNotes: notes[s.id] ?? '' }),
      });
      const d = await r.json();
      if (!r.ok || !d.success) {
        throw new Error(errText(d, c.stepSaveError));
      }
      setRun(prev => prev ? {
        ...prev,
        executionSteps: prev.executionSteps.map(item => item.id === s.id ? { ...item, ...d.data } : item),
      } : prev);
    }
  };

  const updateStep = async (step: ExecutionStep, status?: ExecutionStep['status']) => {
    if (!id || !run) return;
    setBusyStep(step.id);
    setError('');
    try {
      const body = { ...(status ? { status } : {}), technicianNotes: notes[step.id] ?? '' };
      const r = await fetch(`/api/checklist-executions/${id}/steps/${step.id}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const d = await r.json();
      if (!r.ok || !d.success) throw new Error(errText(d, c.stepSaveError));
      setRun(prev => prev ? {
        ...prev,
        executionSteps: prev.executionSteps.map(s => s.id === step.id ? { ...s, ...d.data } : s),
      } : prev);
    } catch (e) {
      setError(e instanceof Error ? e.message : c.stepSaveError);
    } finally {
      setBusyStep('');
    }
  };

  const uploadEvidence = async (step: ExecutionStep, file?: File) => {
    if (!id || !file) return;
    setUploading(step.id);
    setError('');
    try {
      const body = new FormData();
      body.append('file', file);
      const r = await fetch(`/api/checklist-executions/${id}/steps/${step.id}/evidence`, {
        method: 'POST',
        credentials: 'include',
        body,
      });
      const d = await r.json();
      if (!r.ok || !d.success) throw new Error(errText(d, c.evidenceError));
      await flushDirtyNotes();
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : c.evidenceError);
    } finally {
      setUploading('');
    }
  };

  const complete = async () => {
    if (!id) return;
    setSavingComplete(true);
    setError('');
    setIncomplete([]);
    try {
      await flushDirtyNotes();
      const r = await fetch(`/api/checklist-executions/${id}/complete`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const d = await r.json();
      if (!r.ok || !d.success) {
        setIncomplete(d.incompleteSteps || []);
        throw new Error(errText(d, c.completeError));
      }
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : c.completeError);
    } finally {
      setSavingComplete(false);
    }
  };

  const handleCancelExecution = async () => {
    if (!id) return;
    setCancelling(true);
    setError('');
    try {
      const r = await fetch(`/api/checklist-executions/${id}/cancel`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: cancelReason.trim() || undefined }),
      });
      const d = await r.json();
      if (!r.ok || !d.success) throw new Error(errText(d, c.actionError));
      setCancelModalOpen(false);
      setCancelReason('');
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : c.actionError);
    } finally {
      setCancelling(false);
    }
  };

  const handleDeleteExecution = async () => {
    if (!id || !run) return;
    setDeleting(true);
    setError('');
    try {
      const r = await fetch(`/api/checklist-executions/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const d = await r.json();
      if (!r.ok || !d.success) throw new Error(errText(d, c.actionError));
      setDeleteModalOpen(false);
      nav(`/clients/${run.clientId}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : c.actionError);
      setDeleting(false);
    }
  };

  if (loading) return <div className="flex justify-center p-16 text-slate-500"><Loader2 className="animate-spin" /></div>;
  if (!run) return <main className="rounded-xl border bg-white p-8 text-center text-rose-700" dir={isRtl ? 'rtl' : 'ltr'}>{error || c.executionLoadError}</main>;

  return (
    <main className="space-y-5" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="flex items-center justify-between">
        <Link to={`/clients/${run.clientId}`} className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-800">
          <ArrowLeft size={16} />{c.backToClient}
        </Link>
      </div>

      {error && (
        <div role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
          {error}
          {incomplete.length > 0 && (
            <div className="mt-2">
              <b>{c.incompleteTitle}</b>
              <ul className="list-disc ps-5">{incomplete.map(s => <li key={s.id}>{s.stepOrder}. {s.title}</li>)}</ul>
            </div>
          )}
        </div>
      )}

      {/* Main card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-slate-900">{run.templateVersion.title}</h1>
            <p className="mt-1 text-sm text-slate-500">
              <bdi dir="ltr" className="font-mono">{run.templateVersion.template.templateCode} · v{run.templateVersion.versionNumber}</bdi>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
              isCompleted
                ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                : isCancelled
                ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
                : 'bg-blue-50 text-blue-700 ring-1 ring-blue-200'
            }`}>
              {isCompleted ? c.completed : isCancelled ? (c.cancelled || 'Cancelled') : c.inProgress}
            </span>
            {canCancel && (
              <button
                type="button"
                onClick={() => setCancelModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 hover:bg-amber-100 transition-colors"
              >
                <Ban size={13} />
                <span>{c.cancelExecution}</span>
              </button>
            )}
            {canDelete && (
              <button
                type="button"
                onClick={() => setDeleteModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition-colors"
              >
                <Trash2 size={13} />
                <span>{c.deleteRun}</span>
              </button>
            )}
          </div>
        </header>

        <div className="mt-5 grid gap-4 text-sm md:grid-cols-3">
          <div>
            <span className="block text-xs text-slate-500">{c.client || 'Client'}</span>
            <b>{isRtl ? (run.client.nameAr?.trim() || run.client.nameEn?.trim()) : (run.client.nameEn?.trim() || run.client.nameAr?.trim())}</b>
            <div dir="ltr" className="font-mono text-xs text-slate-500">{run.client.code}</div>
          </div>
          <div>
            <span className="block text-xs text-slate-500">{c.technician}</span>
            <b>{isRtl ? run.executedBy.fullNameAr || run.executedBy.fullNameEn : run.executedBy.fullNameEn}</b>
          </div>
          <div>
            <span className="block text-xs text-slate-500">{c.startedAt}</span>
            <b>{new Date(run.startedAt).toLocaleString()}</b>
          </div>
        </div>

        <div className="mt-5">
          <div className="mb-2 flex justify-between text-sm">
            <b>{c.progressTitle}</b>
            <span><bdi dir="ltr">{completed}/{steps.length}</bdi> {c.completedCount} ({pct}%)</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full transition-all ${isCancelled ? 'bg-rose-400' : 'bg-sky-700'}`}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Completion or Cancellation notice */}
      {isCompleted && (
        <p className="flex items-center gap-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
          <ShieldCheck size={18} />{c.completedReadOnly}
        </p>
      )}

      {!isLocked && !canManageExecution && (
        <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50/80 px-4 py-3 text-sm font-medium text-amber-900">
          <ShieldCheck size={18} className="shrink-0 text-amber-700" />
          <span>{c.readOnlyStartedBy.replace('{name}', starterName)}</span>
        </div>
      )}

      {isCancelled && (
        <div className="flex gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <AlertTriangle size={18} className="shrink-0 text-rose-600 mt-0.5" />
          <div>
            <p className="font-semibold">{c.cancelledReadOnly}</p>
            {run.stopReason && (
              <p className="mt-1 text-xs text-rose-700">
                <span className="font-semibold">{c.cancellationReason}: </span>
                {run.stopReason}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Steps list */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold">{c.steps}</h2>
        {steps.map(step => {
          const imgs = instructionImages[step.id] || [];
          const isStepCompleted = step.status === 'COMPLETED';
          const canToggleStep = canManageExecution && !isLocked && busyStep !== step.id;
          const toggleTooltip = isStepCompleted ? c.unmarkCompleted : c.markCompleted;
          return (
            <article
              key={step.id}
              className={`rounded-xl border p-4 shadow-sm transition-colors ${
                isStepCompleted
                  ? 'border-emerald-300 border-s-4 border-s-emerald-500 bg-emerald-50/70'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <header className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span
                    dir="ltr"
                    className={`rounded-lg px-2.5 py-1.5 font-mono font-bold ${
                      isStepCompleted
                        ? 'bg-emerald-100 text-emerald-800 ring-1 ring-emerald-200'
                        : 'bg-blue-50 text-blue-700'
                    }`}
                  >
                    {String(step.stepOrder).padStart(2, '0')}
                  </span>
                  <div>
                    <div className="mb-1 flex flex-wrap gap-2">
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold">
                        {step.isRequiredSnapshot ? c.requiredStep : c.optionalStep}
                      </span>
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        isStepCompleted
                          ? 'bg-emerald-100 text-emerald-800 ring-1 ring-emerald-300'
                          : step.status === 'SKIPPED'
                          ? 'bg-amber-50 text-amber-700 ring-1 ring-amber-200'
                          : 'bg-slate-100 text-slate-600'
                      }`}>
                        {isStepCompleted ? c.completed : step.status === 'SKIPPED' ? c.skipped : c.pending}
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-900">{step.titleSnapshot}</h3>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!canToggleStep}
                  onClick={() => updateStep(step, isStepCompleted ? 'PENDING' : 'COMPLETED')}
                  title={canManageExecution && !isLocked ? toggleTooltip : undefined}
                  aria-label={toggleTooltip}
                  aria-pressed={isStepCompleted}
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 transition-all ${
                    isStepCompleted
                      ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                      : 'border-slate-300 bg-white text-transparent'
                  } ${
                    canToggleStep
                      ? isStepCompleted
                        ? 'cursor-pointer hover:border-emerald-700 hover:bg-emerald-700 hover:scale-105'
                        : 'cursor-pointer hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-500'
                      : 'cursor-not-allowed opacity-60'
                  }`}
                >
                  {busyStep === step.id ? (
                    <Loader2 size={18} className="animate-spin text-current" />
                  ) : (
                    <Check size={20} strokeWidth={2.75} className={isStepCompleted ? 'text-white' : ''} />
                  )}
                </button>
              </header>

              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">{step.instructionsSnapshot}</p>

              {imgs.length > 0 && (
                <div className="mt-3">
                  <p className="mb-2 flex items-center gap-1 text-xs font-semibold text-slate-600">
                    <Image size={14} />{c.instructionImages}
                  </p>
                  <div className="flex flex-wrap gap-3">
                    {imgs.map(img => (
                      <a key={img.id} href={`/api/checklist-instruction-images/${img.id}`} target="_blank" rel="noreferrer" className="max-w-[180px]">
                        <img src={`/api/checklist-instruction-images/${img.id}`} alt={img.originalFilename} className="h-28 w-40 rounded-lg border object-cover" />
                        <bdi dir="ltr" className="mt-1 block truncate text-xs text-blue-700">{img.originalFilename}</bdi>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {canManageExecution && !isLocked && (
                <div className={`mt-4 rounded-lg p-3 ${isStepCompleted ? 'border border-emerald-200/70 bg-white/90' : 'bg-slate-50'}`}>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">{c.technicianNotes}</label>
                  <textarea
                    value={notes[step.id] || ''}
                    onChange={e => setNotes(p => ({ ...p, [step.id]: e.target.value }))}
                    rows={2}
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-sm"
                  />
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button
                      disabled={busyStep === step.id}
                      onClick={() => updateStep(step, step.status === 'COMPLETED' ? 'PENDING' : 'COMPLETED')}
                      className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
                    >
                      {step.status === 'COMPLETED' ? c.reset : c.markCompleted}
                    </button>
                    {!step.isRequiredSnapshot && step.status !== 'SKIPPED' && (
                      <button
                        disabled={busyStep === step.id}
                        onClick={() => updateStep(step, 'SKIPPED')}
                        className="rounded-lg border px-3 py-2 text-xs font-semibold"
                      >
                        {c.skip}
                      </button>
                    )}
                    {step.status === 'SKIPPED' && (
                      <button onClick={() => updateStep(step, 'PENDING')} className="rounded-lg border px-3 py-2 text-xs font-semibold">
                        {c.reset}
                      </button>
                    )}
                    <button
                      disabled={busyStep === step.id}
                      onClick={() => updateStep(step)}
                      className="rounded-lg border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-700"
                    >
                      {c.saveNotes}
                    </button>
                    <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold">
                      <Paperclip size={14} />
                      {uploading === step.id ? c.saving : c.uploadEvidence}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,application/pdf"
                        className="hidden"
                        onChange={e => {
                          const f = e.target.files?.[0];
                          if (f) uploadEvidence(step, f);
                          e.currentTarget.value = '';
                        }}
                      />
                    </label>
                    <span className="text-[10px] text-slate-500">{c.evidenceHint}</span>
                  </div>
                </div>
              )}

              {!(canManageExecution && !isLocked) && Boolean(step.technicianNotes?.trim()) && (
                <div
                  className={`mt-4 rounded-lg border p-3.5 ${
                    isStepCompleted
                      ? 'border-emerald-200 bg-white/95 text-slate-900'
                      : 'border-slate-200 bg-slate-50 text-slate-900'
                  }`}
                >
                  <p className="mb-1.5 text-xs font-semibold text-slate-600">{c.technicianNotes}</p>
                  <p dir="auto" className="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-900">
                    {step.technicianNotes}
                  </p>
                </div>
              )}

              {step.evidences?.length > 0 && (
                <div className="mt-3 border-t pt-3">
                  <p className="mb-2 text-xs font-semibold">{c.evidence}</p>
                  <div className="flex flex-wrap gap-2">
                    {step.evidences.map(ev => (
                      <a
                        key={ev.id}
                        href={`/api/checklist-evidence/${ev.id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs text-blue-800"
                      >
                        <FileText size={14} />
                        <bdi dir="ltr" className="max-w-[220px] truncate">{ev.originalFilename}</bdi>
                        <span className="text-slate-500">{(Number(ev.fileSizeBytes) / 1024).toFixed(0)} KB</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </section>

      {!isLocked && canManageExecution && (
        <footer className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
          <span className="text-sm text-slate-500">{c.optionalCanSkip}</span>
          <button
            disabled={savingComplete}
            onClick={complete}
            className="rounded-lg bg-sky-700 px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50"
          >
            {savingComplete ? c.completing : c.completeChecklist}
          </button>
        </footer>
      )}

      {/* Cancel Execution Modal */}
      {cancelModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4" dir={isRtl ? 'rtl' : 'ltr'}>
          <section className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 text-amber-600">
                <Ban size={20} />
                <h2 className="text-lg font-bold text-slate-900">{c.cancelExecutionTitle}</h2>
              </div>
              <button onClick={() => setCancelModalOpen(false)} aria-label={c.close} className="rounded p-1 text-slate-400 hover:text-slate-600">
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
                disabled={cancelling}
                onClick={() => setCancelModalOpen(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50"
              >
                {c.cancel}
              </button>
              <button
                type="button"
                disabled={cancelling}
                onClick={handleCancelExecution}
                className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
              >
                {cancelling ? <Loader2 size={14} className="animate-spin" /> : null}
                {cancelling ? c.cancelling : c.confirmCancel}
              </button>
            </div>
          </section>
        </div>
      )}

      {/* Delete Run Modal */}
      {deleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4" dir={isRtl ? 'rtl' : 'ltr'}>
          <section className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 text-rose-600">
                <Trash2 size={20} />
                <h2 className="text-lg font-bold text-slate-900">{c.deleteRunTitle}</h2>
              </div>
              <button onClick={() => setDeleteModalOpen(false)} aria-label={c.close} className="rounded p-1 text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </div>
            <p className="text-sm text-slate-600 mb-5">{c.deleteRunConfirm}</p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteModalOpen(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50"
              >
                {c.cancel}
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDeleteExecution}
                className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
              >
                {deleting ? <Loader2 size={14} className="animate-spin" /> : null}
                {deleting ? c.deleting : c.confirmDelete}
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
};
