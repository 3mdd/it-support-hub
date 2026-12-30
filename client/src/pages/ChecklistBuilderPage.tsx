import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowDown, ArrowLeft, ArrowUp, CheckCircle2, Copy, GripVertical,
  ImagePlus, Loader2, Plus, ShieldCheck, Sparkles, Trash2, X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { ChecklistStep } from '../components/checklists/types';
import { copyToClipboard } from '../utils/clipboard';

/* ------------------------------------------------------------------ */
/*  AI Formatting Prompts for Quick Import Parser                     */
/* ------------------------------------------------------------------ */
const EN_AI_PROMPT = `You are an expert IT documentation and technical procedures assistant for IT Support Hub.
Convert the provided raw notes, procedure documents, or screenshots into a cleanly formatted, numbered technical checklist strictly matching our Quick Import parser specifications.

FORMATTING RULES:
1. Output language: Detect the language of the source notes/text and output the steps in that same language (Arabic if Arabic notes, English if English notes).
2. Numbering & Separation: Number each step sequentially (1., 2., 3., ...). Put EXACTLY ONE blank line between steps, and ZERO blank lines inside a single step.
3. Step Title (Line 1): The very first line of each numbered item MUST be a concise, imperative Step Title (e.g. "1. Restart Print Spooler Service").
   - Do NOT use colons (":") or markdown symbols (no "**bold**", no "# headers").
   - If a step is non-mandatory / optional, append " (optional)" (or " (اختياري)" if in Arabic) to the end of the title line.
4. Step Instructions (Lines 2+): All subsequent lines of that item are detailed instructions.
   - Do NOT start any instruction line with bullets (-, *, •) or sub-numbering (1., 2., 3.). Write plain instruction lines only.
   - Keep all English UI, setting, button, and menu names intact (e.g. Settings, Network & Internet, Apply, Restart), alongside exact paths (e.g. C:\\Windows\\System32, \\\\server\\share), commands, scripts, flags, filenames, port numbers, URLs, and expected verification results.
5. Strict Output: Return ONLY the raw formatted checklist inside a single markdown code block (\`\`\`). Do NOT include any greeting, explanation, conversational commentary, or closing remarks.

Input notes to convert:
[PASTE YOUR NOTES / DOCUMENTATION HERE]`;

const AR_AI_PROMPT = `أنت مساعد خبير في توثيق إجراءات تقنية المعلومات لمركز دعم IT Support Hub.
قم بتحويل الملاحظات أو المستندات أو نصوص الإجراءات الفنية المرفقة إلى قائمة فحص مرقمة ومجهزة خصيصاً لمحلل الاستيراد السريع (Quick Import).

قواعد التنسيق الإلزامية:
1. لغة المخرجات: اعتمد نفس لغة الملاحظات المدخلة (إذا كانت الملاحظات بالعربية فاكتب الخطوات بالعربية، وإذا كانت بالإنجليزية فاكتبها بالإنجليزية).
2. الترقيم والفصل: ابدأ كل خطوة برقم تسلسلي (1. أو 2. أو 3.). ضع سطراً فارغاً واحداً فقط بين كل خطوة والتي تليها، وبدون أي أسطر فارغة داخل الخطوة الواحدة.
3. عنوان الخطوة (السطر الأول): السطر الأول من كل عنصر يجب أن يكون عنواناً مختصراً وواضحاً بصيغة الأمر (مثال: "1. إعادة تشغيل خدمة Print Spooler").
   - لا تستخدم النقطتين الرأسيتين (:) أو رموز ماركداون (بدون ** أو #).
   - إذا كانت الخطوة غير إلزامية / اختيارية، أضف في نهاية سطر العنوان: " (اختياري)" (أو " (optional)" للإنجليزية).
4. تعليمات الخطوة (الأسطر التالية): الأسطر التي تلي سطر العنوان مباشرة تمثل التعليمات التفصيلية.
   - يُمنع منعاً باتاً بدء أي سطر تعليمات برموز التعداد النقطي (- أو * أو •) أو الترقيم الفرعي (1. أو 2. أو 3.). اكتب أسطر التعليمات كنص عادي فقط.
   - حافظ بدقة على أسماء عناصر الواجهة والإعدادات والأزرار والقوائم باللغة الإنجليزية كما هي (مثل Settings، Network & Internet، Apply، Restart)، إلى جانب المسارات الكاملة (مثل C:\\Windows\\System32 أو \\\\server\\share)، الأوامر، أسماء الملفات، أرقام المنافذ، الروابط، وفحوصات التحقق والتأكيد.
5. المخرجات فقط: ضع النتيجة الكاملة حصراً داخل كتلة كود برمجية واحدة (\`\`\`) بدون أي مقدمة أو تعليق ترحيبي أو خاتمة.

الملاحظات المطلوب تحويلها:
[الصق الملاحظات أو المستندات هنا]`;

/* ------------------------------------------------------------------ */
/*  Types                                                                */
/* ------------------------------------------------------------------ */
type DraftStep = ChecklistStep & { localId: string; imageFile?: File };

const createStep = (): DraftStep => ({
  localId: generateUUID(),
  stepOrder: 1,
  title: '',
  instructions: '',
  isRequired: true,
});

const errorText = (d: any, fallback: string) =>
  d?.message || d?.error?.message || d?.error || fallback;


function generateUUID(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}


/* ------------------------------------------------------------------ */
/*  ChecklistBuilderPage                                                 */
/* ------------------------------------------------------------------ */
export const ChecklistBuilderPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const editing = !!id;
  const { t, isRtl } = useLanguage();
  const c = t.checklists;
  const nav = useNavigate();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [steps, setSteps] = useState<DraftStep[]>([createStep()]);
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState('');
  const [copiedAiPrompt, setCopiedAiPrompt] = useState(false);

  const copyAiPrompt = async () => {
    const textToCopy = isRtl ? AR_AI_PROMPT : EN_AI_PROMPT;
    try {
      await copyToClipboard(textToCopy);
      setCopiedAiPrompt(true);
      setTimeout(() => setCopiedAiPrompt(false), 2500);
    } catch (err) {
      console.error('Failed to copy AI formatting prompt:', err);
    }
  };
  /* ---------------------------------------------------------------- */
  /*  Load existing template for edit                                   */
  /* ---------------------------------------------------------------- */
  useEffect(() => {
    if (!id) return;
    let alive = true;
    (async () => {
      try {
        const r = await fetch(`/api/checklists/templates/${id}`, { credentials: 'include' });
        const d = await r.json();
        if (!r.ok || !d.success) throw new Error(errorText(d, c.loadError));
        if (!alive) return;

        const template = d.data;
        // For editing: use the latest DRAFT/REJECTED version if present,
        // otherwise fall back to the first version (APPROVED/PUBLISHED → will create new draft on save).
        const version = template.versions?.[0] ?? null;

        setCode(template.templateCode ?? '');
        setCategory(template.category ?? '');
        setTitle(version?.title ?? '');
        setDescription(version?.description ?? '');
        setSteps(
          (version?.steps ?? []).map((s: ChecklistStep) => ({
            ...s,
            localId: generateUUID(),
          }))
        );
      } catch (e) {
        if (alive) setError(e instanceof Error ? e.message : c.loadError);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [id]);

  /* ---------------------------------------------------------------- */
  /*  Step manipulation                                                 */
  /* ---------------------------------------------------------------- */
  const patchStep = (localId: string, patch: Partial<DraftStep>) =>
    setSteps(prev => prev.map(s => s.localId === localId ? { ...s, ...patch } : s));

  const move = (index: number, delta: number) =>
    setSteps(prev => {
      const next = [...prev];
      const target = index + delta;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });

  /* ---------------------------------------------------------------- */
  /*  Quick import                                                      */
  /* ---------------------------------------------------------------- */
  const closeImportModal = () => {
    setImportOpen(false);
    setImportError('');
  };

  const importSteps = () => {
    const normalized = importText.replace(/\r\n?/g, '\n').trim();
    const cleaned = /^```[^\n]*\n[\s\S]*\n```$/.test(normalized)
      ? normalized.replace(/^```[^\n]*\n/, '').replace(/\n```$/, '').trim()
      : normalized;

    if (!cleaned) {
      setImportError(c.importEmpty);
      return;
    }

    const lines = cleaned.split('\n');
    const numberedMarker = /^\s*[0-9٠-٩۰-۹]+[.)、](?:\s+|$)/;
    const bulletMarker = /^\s*[-*•]\s+/;
    const hasNumberedHeaders = lines.some(line => numberedMarker.test(line));
    let groups: string[][] = [];

    if (hasNumberedHeaders) {
      for (const line of lines) {
        if (numberedMarker.test(line)) {
          groups.push([line.replace(numberedMarker, '').trim()]);
        } else if (line.trim() && groups.length) {
          groups[groups.length - 1].push(line.trim());
        }
      }
    } else {
      const firstNonEmpty = lines.find(line => line.trim()) ?? '';
      const hasBlankLineSeparation = /\n\s*\n/.test(cleaned);
      if (!hasBlankLineSeparation && bulletMarker.test(firstNonEmpty)) {
        for (const line of lines) {
          if (bulletMarker.test(line)) {
            groups.push([line.replace(bulletMarker, '').trim()]);
          } else if (line.trim() && groups.length) {
            groups[groups.length - 1].push(line.trim());
          }
        }
      } else {
        groups = cleaned
          .split(/\n\s*\n/)
          .map(part => part.split('\n').map(x => x.trim()).filter(Boolean))
          .filter(g => g.length > 0);
      }
    }

    const optionalPattern = /\(\s*(?:optional|اختياري)\s*\)/i;
    const optionalStripPattern = /[ \t]*\(\s*(?:optional|اختياري)\s*\)/gi;

    const parsed: DraftStep[] = groups
      .filter(g => g.join(' ').trim())
      .map((g, idx) => {
        const full = g.join('\n');
        const optional = optionalPattern.test(full);
        const stepTitle = g[0]
          .replace(optionalStripPattern, ' ')
          .replace(/\s+/g, ' ')
          .trim();
        const stepInstructions = g
          .slice(1)
          .map(line => line.replace(optionalStripPattern, ' ').replace(/[ \t]+/g, ' ').trim())
          .filter(Boolean)
          .join('\n');
        return {
          localId: generateUUID(),
          stepOrder: idx + 1,
          title: stepTitle,
          instructions: stepInstructions,
          isRequired: !optional,
        };
      });

    const validSteps = parsed
      .filter(s => s.title.trim() && s.instructions.trim())
      .map((s, idx) => ({ ...s, stepOrder: idx + 1 }));

    if (!validSteps.length) {
      setImportError(parsed.length ? c.stepRequired : c.importEmpty);
      return;
    }

    setSteps(validSteps);
    setImportOpen(false);
    setImportText('');
    setImportError('');
    setError('');
  };

  /* ---------------------------------------------------------------- */
  /*  Save                                                              */
  /* ---------------------------------------------------------------- */
  const save = async (submitForApproval: boolean) => {
    setError('');
    if (!title.trim() || !category.trim()) { setError(c.titleRequired); return; }
    if (!steps.length || steps.some(s => !s.title.trim() || !s.instructions.trim())) {
      setError(c.stepRequired);
      return;
    }
    setSaving(true);

    const body = {
      ...(code.trim() ? { code: code.trim() } : {}),
      title: title.trim(),
      category: category.trim(),
      description: description.trim() || null,
      submitForApproval,
      steps: steps.map((s, i) => ({
        stepOrder: i + 1,
        title: s.title.trim(),
        instructions: s.instructions.trim(),
        isRequired: s.isRequired,
      })),
    };

    try {
      const r = await fetch(
        editing ? `/api/checklists/templates/${id}` : '/api/checklists/templates',
        {
          method: editing ? 'PUT' : 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        },
      );
      const d = await r.json();
      if (!r.ok || !d.success) throw new Error(errorText(d, c.saveError));

      // PUT returns { templateId, version } — POST returns { template, version }
      const templateId = d.data?.template?.id ?? d.data?.templateId ?? id;

      // Fetch saved template to get the new step IDs for image upload
      const detailRes = await fetch(`/api/checklists/templates/${templateId}`, { credentials: 'include' });
      const detail = await detailRes.json();
      if (!detailRes.ok || !detail.success) throw new Error(errorText(detail, c.saveError));

      // Find the most-recently-created version (first in list, ordered desc)
      const savedVersion = detail.data.versions?.[0];

      // Upload any pending step images
      for (let i = 0; i < steps.length; i++) {
        const s = steps[i];
        if (s.imageFile && savedVersion?.steps?.[i]?.id) {
          const form = new FormData();
          form.append('file', s.imageFile);
          const up = await fetch(
            `/api/checklists/templates/${templateId}/steps/${savedVersion.steps[i].id}/image`,
            { method: 'POST', credentials: 'include', body: form },
          );
          const uploadData = await up.json();
          if (!up.ok || !uploadData.success) throw new Error(errorText(uploadData, c.saveError));
        }
      }

      nav('/checklists');
    } catch (e) {
      setError(e instanceof Error ? e.message : c.saveError);
    } finally {
      setSaving(false);
    }
  };

  /* ---------------------------------------------------------------- */
  /*  Render                                                            */
  /* ---------------------------------------------------------------- */
  return (
    <main className="mx-auto max-w-5xl space-y-6 pb-24" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* Back link */}
      <Link
        to="/checklists"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-900"
      >
        <ArrowLeft size={15} />
        {t.common.back}
      </Link>

      {/* Page header */}
      <header className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-bold text-slate-900">
          {editing ? c.builderTitle : c.newBuilderTitle}
        </h1>
        <p className="mt-1 text-sm text-slate-500">{c.governance}</p>
      </header>

      {/* Error */}
      {error && (
        <p role="alert" className="rounded-xl bg-rose-50 border border-rose-200 p-3.5 text-sm text-rose-700">
          {error}
        </p>
      )}

      {loading ? (
        <div className="flex justify-center py-16 text-slate-500">
          <Loader2 className="animate-spin" size={28} />
        </div>
      ) : (
        <>
          {/* ── General Information card ── */}
          <section className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="border-b border-slate-100 bg-slate-50 px-5 py-3.5 flex items-center gap-2">
              <ShieldCheck size={16} className="text-slate-500 shrink-0" />
              <div>
                <h2 className="text-sm font-bold text-slate-800">{c.templateTitle ? 'General Information' : 'General Information'}</h2>
                <p className="text-xs text-slate-500">{c.descriptionOptional ? 'Baseline metadata and category' : ''}</p>
              </div>
            </div>
            <div className="grid gap-4 p-5 md:grid-cols-2">
              {/* Title */}
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                  {c.templateTitle} <span className="text-rose-500">*</span>
                </label>
                <input
                  required
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-200 focus:border-sky-400"
                />
              </div>
              {/* Category */}
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                  {c.categoryRequired} <span className="text-rose-500">*</span>
                </label>
                <input
                  required
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-200 focus:border-sky-400"
                />
              </div>
              {/* Template code */}
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                  {c.templateCode}
                </label>
                <input
                  dir="ltr"
                  value={code}
                  onChange={e => setCode(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-mono text-left outline-none focus:ring-2 focus:ring-sky-200 focus:border-sky-400"
                  placeholder="TPL-XXXX"
                />
              </div>
              {/* Description */}
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                  {c.descriptionOptional}
                </label>
                <textarea
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  rows={2}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-200 resize-none"
                />
              </div>
            </div>
          </section>

          {/* ── Steps header ── */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {c.steps} <span className="text-slate-400 font-normal text-base">({steps.length})</span>
              </h2>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => { setImportError(''); setImportOpen(true); }}
                className="inline-flex items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-800 hover:bg-indigo-100 transition-colors"
              >
                <Sparkles size={15} />
                {c.importButton}
              </button>
              <button
                onClick={() => setSteps(prev => [...prev, createStep()])}
                className="inline-flex items-center gap-2 rounded-lg bg-sky-700 px-3 py-2 text-sm font-semibold text-white hover:bg-sky-800 transition-colors"
              >
                <Plus size={15} />
                {c.addStep}
              </button>
            </div>
          </div>

          {/* ── Step cards ── */}
          <div className="space-y-3">
            {steps.map((s, i) => (
              <article
                key={s.localId}
                className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden"
              >
                {/* Step card header bar */}
                <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-slate-50 px-4 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <GripVertical size={16} className="text-slate-300 cursor-grab shrink-0" />
                    <span
                      dir="ltr"
                      className="rounded-lg bg-blue-50 px-2.5 py-1 font-mono font-bold text-blue-700 text-sm"
                    >
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                        s.isRequired
                          ? 'bg-blue-50 text-blue-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {s.isRequired ? c.required : c.optional}
                    </span>
                  </div>
                  <div className="flex items-center gap-0.5">
                    <button
                      title={c.moveUp}
                      onClick={() => move(i, -1)}
                      disabled={i === 0}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30 transition-colors"
                    >
                      <ArrowUp size={15} />
                    </button>
                    <button
                      title={c.moveDown}
                      onClick={() => move(i, 1)}
                      disabled={i === steps.length - 1}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30 transition-colors"
                    >
                      <ArrowDown size={15} />
                    </button>
                    <button
                      title={c.deleteStep}
                      onClick={() => setSteps(prev => prev.filter((_, n) => n !== i))}
                      className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 transition-colors"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                {/* Step card body */}
                <div className="p-4 space-y-3">
                  <div className="grid gap-3 md:grid-cols-[1fr_auto]">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        {c.stepTitle} <span className="text-rose-500">*</span>
                      </label>
                      <input
                        value={s.title}
                        onChange={e => patchStep(s.localId, { title: e.target.value })}
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-sky-200 focus:border-sky-400"
                        placeholder={c.stepTitle}
                      />
                    </div>
                    <div className="flex items-end pb-0.5">
                      <label className="inline-flex items-center gap-2 text-sm cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={s.isRequired}
                          onChange={e => patchStep(s.localId, { isRequired: e.target.checked })}
                          className="h-4 w-4 rounded border-slate-300 text-sky-700 focus:ring-sky-200"
                        />
                        <span className="font-semibold text-slate-700">{c.required}</span>
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      {c.instructions} <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      value={s.instructions}
                      onChange={e => patchStep(s.localId, { instructions: e.target.value })}
                      rows={3}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-sky-200 resize-y"
                      placeholder={c.instructions}
                    />
                  </div>

                  {/* Image upload */}
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors">
                      <ImagePlus size={14} />
                      {c.uploadImage}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={e => patchStep(s.localId, { imageFile: e.target.files?.[0] })}
                      />
                    </label>
                    {s.imageFile && (
                      <span className="flex items-center gap-1 text-xs text-emerald-700">
                        <CheckCircle2 size={12} />
                        <bdi dir="ltr">{s.imageFile.name}</bdi>
                      </span>
                    )}
                    {s.instructionalImages?.map(img => (
                      <a
                        key={img.id}
                        href={`/api/checklist-instruction-images/${img.id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-blue-700 hover:underline"
                      >
                        <bdi dir="ltr">{img.originalFilename}</bdi>
                      </a>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>

          {steps.length === 0 && (
            <div className="rounded-xl border-2 border-dashed border-slate-200 p-8 text-center text-slate-400">
              <Plus size={24} className="mx-auto mb-2 opacity-40" />
              <p className="text-sm">{c.empty}</p>
            </div>
          )}

          {/* Image hint */}
          <p className="rounded-lg bg-indigo-50 border border-indigo-100 p-3 text-xs text-slate-600">
            {c.imageHint}
          </p>

          {/* Approval notice */}
          <div className="flex gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <ShieldCheck size={18} className="shrink-0 text-indigo-600 mt-0.5" />
            <div className="text-sm text-slate-600">
              <span className="font-semibold text-slate-800">{c.approvalTitle ? 'Approval Workflow Notice' : 'Approval Workflow Notice'}: </span>
              {c.governance}
            </div>
          </div>
        </>
      )}

      {/* Sticky footer */}
      <footer className="fixed bottom-0 left-0 right-0 z-30 flex flex-wrap justify-end gap-2 border-t border-slate-200 bg-white px-6 py-3 shadow-lg">
        <button
          onClick={() => nav('/checklists')}
          className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50"
        >
          {c.cancel}
        </button>
        <button
          disabled={saving || loading}
          onClick={() => save(false)}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          {saving ? c.saving : c.saveDraft}
        </button>
        <button
          disabled={saving || loading}
          onClick={() => save(true)}
          className="rounded-lg bg-sky-700 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-800 disabled:opacity-50"
        >
          {saving ? c.saving : c.submitSave}
        </button>
      </footer>

      {/* Import modal */}
      {importOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <section
            className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl"
            dir={isRtl ? 'rtl' : 'ltr'}
          >
            <header className="mb-4 flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-bold text-slate-900">{c.importTitle}</h2>
                  <button
                    type="button"
                    onClick={copyAiPrompt}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold shadow-sm transition-all ${
                      copiedAiPrompt
                        ? 'bg-emerald-100 text-emerald-800 ring-1 ring-emerald-300'
                        : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100 ring-1 ring-indigo-200'
                    }`}
                    title={c.aiPromptDesc}
                  >
                    {copiedAiPrompt ? (
                      <>
                        <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                        <span>{c.aiPromptCopied || 'Copied!'}</span>
                      </>
                    ) : (
                      <>
                        <Sparkles size={14} className="text-indigo-600 shrink-0" />
                        <span>{c.copyAiPrompt || 'Copy AI Prompt'}</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="mt-1 text-xs text-slate-500">{c.importHint}</p>
              </div>
              <button
                onClick={closeImportModal}
                className="text-slate-400 hover:text-slate-600 shrink-0 mt-0.5"
                aria-label={c.cancel}
              >
                <X size={20} />
              </button>
            </header>
            <textarea
              value={importText}
              onChange={e => {
                setImportText(e.target.value);
                if (importError) setImportError('');
              }}
              placeholder={c.importPlaceholder}
              rows={12}
              className="w-full rounded-xl border border-slate-200 p-3 font-mono text-sm outline-none focus:ring-2 focus:ring-sky-200 resize-none"
            />
            {importError && (
              <p role="alert" className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
                {importError}
              </p>
            )}
            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={closeImportModal}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50"
              >
                {c.cancel}
              </button>
              <button
                onClick={importSteps}
                className="rounded-lg bg-sky-700 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-800"
              >
                {c.parseImport}
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
};
