import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Clipboard, KeyRound, Loader2, Plus, Search, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { CredentialDetailsModal } from './CredentialDetailsModal';
import { CredentialFormModal, CredentialRecord } from './CredentialFormModal';
import { copyToClipboard } from '../../utils/clipboard';

interface Props { clientId:string; clientName:string; clientCode:string; onCountUpdate:(count:number)=>void; }
export const AccessCredentialsTab:React.FC<Props>=({clientId,clientName,clientCode,onCountUpdate})=>{
 const {t,isRtl}=useLanguage();const {user}=useAuth();const x=t.credentials;const canEdit=!!user&&user.role!=='READ_ONLY';
 const [items,setItems]=useState<CredentialRecord[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState('');const [query,setQuery]=useState('');const [form,setForm]=useState<CredentialRecord|null|undefined>(undefined);const [detail,setDetail]=useState<CredentialRecord|null>(null);
 const [copyingId,setCopyingId]=useState<string|null>(null);const [copiedId,setCopiedId]=useState<string|null>(null);
 const refresh=useCallback(async()=>{setLoading(true);setError('');try{const r=await fetch(`/api/clients/${clientId}/credentials`,{credentials:'include'});const d=await r.json();if(!r.ok||!d.success)throw new Error();const list=d.credentials||d.data||[];setItems(list);onCountUpdate(list.length);}catch{setError(x.loadError);}finally{setLoading(false);}},[clientId,x.loadError]);
 useEffect(()=>{refresh();},[refresh]);
 const filtered=useMemo(()=>{const q=query.trim().toLowerCase();if(!q)return items;return items.filter(c=>[c.systemName,c.applicationName,c.username,c.account,c.server,c.serverOrUrl,c.serverHostname,c.serverUrl,c.hostname,c.url,c.purpose].some(v=>String(v||'').toLowerCase().includes(q)));},[items,query]);
 const cp=async(value:string)=>{try{await copyToClipboard(value);}catch{setError(x.loadError);}};
 const copyPassword=async(id:string)=>{
   setCopyingId(id);setError('');
   try{
     const r=await fetch(`/api/credentials/${id}/copy`,{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'}});
     const d=await r.json();
     if(!r.ok||!d.success)throw new Error(d?.error?.message||d?.message||d?.error||x.revealError);
     await copyToClipboard(d.data?.password??d.password??d.secret??'');
     setCopiedId(id);
     setTimeout(()=>setCopiedId(prev=>prev===id?null:prev),2000);
   }catch(err){
     setError(err instanceof Error?err.message:x.revealError);
   }finally{
     setCopyingId(prev=>prev===id?null:prev);
   }
 };
 const get=(c:CredentialRecord,key:string,...aliases:string[])=>String(c[key]??aliases.map(a=>c[a]).find(Boolean)??'');
 return <section className="space-y-3" dir={isRtl?'rtl':'ltr'}>
 <div className="flex flex-wrap items-center justify-between gap-3 bg-amber-50/60 border border-amber-200/80 border-t-2 border-t-amber-600 rounded-xl px-4 py-3">
   <div className="flex items-center gap-2.5">
     <div className="w-8 h-8 rounded-lg bg-amber-600 text-white flex items-center justify-center shrink-0"><KeyRound size={16}/></div>
     <div><h2 className="text-sm font-bold text-slate-900">{x.title}</h2><p className="text-xs text-amber-900/70">{x.subtitle}</p></div>
   </div>
   {canEdit&&<button onClick={()=>setForm(null)} className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"><Plus size={15}/>{x.add}</button>}
 </div>
 <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50/90 py-2 px-3 text-xs text-amber-900"><ShieldCheck className="shrink-0 text-amber-600" size={16}/><div className="truncate"><b>{x.securityTitle}:</b> {x.securityNotice}</div></div>
 <div className="relative"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 rtl:left-auto rtl:right-3"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={x.search} className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-9 pr-3 text-sm outline-none focus:border-amber-500 rtl:pl-3 rtl:pr-9"/></div>
 {error&&<p role="alert" className="text-sm text-red-600">{error}</p>}
 <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white"><table className="w-full min-w-[920px] text-left rtl:text-right text-sm"><thead className="bg-slate-50 text-[11px] font-bold uppercase text-slate-500"><tr>{[x.system,x.username,x.server,x.purpose,x.lastUpdated,x.actions].map((v,i)=><th key={i} className="px-3 py-2.5">{v}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{loading?<tr><td colSpan={6} className="py-10 text-center text-slate-500"><Loader2 className="mx-auto mb-2 animate-spin"/>{t.common.loading}</td></tr>:filtered.length===0?<tr><td colSpan={6} className="py-10 text-center text-slate-500"><KeyRound className="mx-auto mb-2 text-slate-300"/>{items.length?x.noMatch:x.empty}</td></tr>:filtered.map(c=>{const name=get(c,'systemName','applicationName');const username=get(c,'username','account');const server=get(c,'server','serverOrUrl','serverHostname','serverUrl','hostname','url');return <tr key={c.id} className="hover:bg-amber-50/20"><td className="px-3 py-2.5 font-semibold text-slate-800">{name}</td><td className="px-3 py-2.5"><div className="flex max-w-[190px] items-center gap-1 rounded bg-amber-50 px-2 py-0.5 border border-amber-100"><span dir="ltr" title={username} className="min-w-0 truncate font-mono text-xs text-slate-800">{username}</span><button onClick={()=>cp(username)} title={x.copyUsername} aria-label={x.copyUsername} className="shrink-0 text-amber-700 hover:text-amber-900"><Clipboard size={13}/></button></div></td><td className="px-3 py-2.5"><div className="flex max-w-[210px] items-center gap-1"><span dir="ltr" title={server} className="min-w-0 truncate font-mono text-xs text-slate-700">{server}</span><button onClick={()=>cp(server)} title={x.copyServer} aria-label={x.copyServer} className="shrink-0 text-amber-700 hover:text-amber-900"><Clipboard size={13}/></button></div></td><td className="max-w-[220px] truncate px-3 py-2.5 text-slate-600">{get(c,'purpose')}</td><td className="whitespace-nowrap px-3 py-2.5 text-xs text-slate-600">{c.lastUpdated?new Date(c.lastUpdated).toLocaleDateString():c.updatedAt?new Date(c.updatedAt).toLocaleDateString():'—'}</td><td className="whitespace-nowrap px-3 py-2.5"><div className="flex items-center gap-1.5 whitespace-nowrap"><button onClick={()=>setDetail(c)} className="rounded bg-amber-50 border border-amber-200 px-2.5 py-1 text-xs font-semibold text-amber-800 hover:bg-amber-100">{x.view}</button>{canEdit&&<button onClick={()=>setForm(c)} className="rounded bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200">{x.edit}</button>}{canEdit&&<button type="button" disabled={copyingId===c.id} onClick={()=>copyPassword(c.id)} title={copiedId===c.id?x.copied:x.copyPassword} aria-label={copiedId===c.id?x.copied:x.copyPassword} className={`inline-flex items-center gap-1 rounded border px-2.5 py-1 text-xs font-semibold transition-colors disabled:opacity-60 ${copiedId===c.id?'border-emerald-200 bg-emerald-50 text-emerald-700':'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}>{copyingId===c.id?<Loader2 size={13} className="animate-spin"/>:copiedId===c.id?<Check size={13}/>:<KeyRound size={13}/>}{copiedId===c.id?x.copied:x.copyPassword}</button>}</div></td></tr>;})}</tbody></table></div>
 {form!==undefined&&<CredentialFormModal clientId={clientId} clientName={clientName} clientCode={clientCode} credential={form} onClose={()=>setForm(undefined)} onSaved={refresh}/>}
 {detail&&<CredentialDetailsModal credential={detail} clientName={clientName} clientCode={clientCode} canEdit={canEdit} onClose={()=>setDetail(null)} onEdit={()=>{setForm(detail);setDetail(null);}}/>}
 </section>;
};
