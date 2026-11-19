import React, { useState } from 'react';
import { Eye, EyeOff, KeyRound, ShieldCheck, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export interface CredentialRecord {
  id: string; systemName: string; username: string; server: string; purpose: string; notes?: string | null;
  lastUpdated?: string; updatedBy?: string; [key: string]: any;
}

interface Props { clientId: string; clientName: string; clientCode: string; credential?: CredentialRecord | null; onClose: () => void; onSaved: () => void; }

export const CredentialFormModal: React.FC<Props> = ({ clientId, clientName, clientCode, credential, onClose, onSaved }) => {
  const { t, isRtl } = useLanguage(); const x = t.credentials;
  const [form, setForm] = useState({ systemName: credential?.systemName || '', username: credential?.username || '', password: '', server: credential?.serverOrUrl || credential?.server || '', purpose: credential?.purpose || '', notes: credential?.additionalNotes || credential?.notes || '' });
  const [showPassword, setShowPassword] = useState(false); const [saving, setSaving] = useState(false); const [error, setError] = useState('');
  const update = (key: keyof typeof form, value: string) => setForm(v => ({ ...v, [key]: value }));
  const submit = async (e: React.FormEvent) => { e.preventDefault(); setSaving(true); setError('');
    try {
      const payload: Record<string, string> = { systemName: form.systemName, username: form.username, password: form.password, serverOrUrl: form.server, purpose: form.purpose, additionalNotes: form.notes };
      if (credential && !payload.password) delete payload.password;
      const res = await fetch(credential ? `/api/credentials/${credential.id}` : `/api/clients/${clientId}/credentials`, { method: credential ? 'PUT' : 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await res.json(); if (!res.ok || !data.success) throw new Error(data?.error?.message || data?.message || data?.error || x.saveError);
      onSaved(); onClose();
    } catch (err) { setError(err instanceof Error ? err.message : x.saveError); } finally { setSaving(false); }
  };
  const input = 'w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100';
  const label = (caption: string, required = false) => <label className="block text-xs font-semibold text-slate-700 mb-1.5">{caption}{required && <span className="text-red-500"> *</span>}</label>;
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4" dir={isRtl ? 'rtl' : 'ltr'}>
    <form onSubmit={submit} className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white shadow-2xl">
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-4"><div className="flex items-center gap-3"><span className="rounded-lg bg-blue-50 p-2 text-blue-700"><KeyRound size={20}/></span><div><h2 className="font-bold text-slate-900">{credential ? x.editTitle : x.addTitle}</h2><p className="text-xs text-slate-500">{clientName} • <bdi dir="ltr">{clientCode}</bdi></p></div></div><button type="button" onClick={onClose} aria-label={x.close}><X size={20}/></button></header>
      <div className="space-y-4 p-6">
        <div className="flex gap-3 rounded-lg border border-sky-100 bg-sky-50 p-4 text-sm text-sky-950"><ShieldCheck className="shrink-0 text-sky-700" size={20}/><p><b>{x.securityTitle}:</b> {x.securityNotice}</p></div>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <div className="grid gap-4 sm:grid-cols-2"><div>{label(x.system,true)}<input className={input} required value={form.systemName} onChange={e=>update('systemName',e.target.value)} placeholder={x.systemPlaceholder}/></div><div>{label(x.username,true)}<input dir="ltr" className={input} required value={form.username} onChange={e=>update('username',e.target.value)} placeholder={x.usernamePlaceholder}/></div></div>
        <div>{label(x.password,!credential)}{credential && <p className="mb-1.5 text-xs text-slate-500">{x.keepPassword}</p>}<div className="relative"><input dir="ltr" type={showPassword?'text':'password'} className={`${input} pr-10 text-left font-mono`} required={!credential} value={form.password} onChange={e=>update('password',e.target.value)} autoComplete="new-password"/><button type="button" onClick={()=>setShowPassword(v=>!v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" aria-label={showPassword?x.hide:x.reveal}>{showPassword?<EyeOff size={17}/>:<Eye size={17}/>}</button></div></div>
        <div>{label(x.server,true)}<input dir="ltr" className={input} required value={form.server} onChange={e=>update('server',e.target.value)} placeholder={x.serverPlaceholder}/></div>
        <div>{label(x.purpose,true)}<textarea className={input} required rows={2} value={form.purpose} onChange={e=>update('purpose',e.target.value)} placeholder={x.purposePlaceholder}/></div>
        <div>{label(x.notes)}<textarea className={input} rows={3} value={form.notes} onChange={e=>update('notes',e.target.value)} placeholder={x.notesPlaceholder}/></div>
      </div>
      <footer className="sticky bottom-0 flex justify-end gap-2 border-t border-slate-100 bg-slate-50 px-6 py-4"><button type="button" onClick={onClose} className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm">{x.cancel}</button><button disabled={saving} className="rounded-lg bg-sky-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">{saving?x.saving:x.save}</button></footer>
    </form>
  </div>;
};
