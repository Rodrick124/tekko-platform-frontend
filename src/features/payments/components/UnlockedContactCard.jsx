import { Check, Clock3, Copy, MessageCircle, Phone } from 'lucide-react'
import { useEffect, useState } from 'react'
import technicianImage from '../../../assets/images/servicelink-technician.jpg'

function formatRemaining(expiresAt) {
  const seconds = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000))
  const hours = String(Math.floor(seconds / 3600)).padStart(2, '0')
  const minutes = String(Math.floor((seconds % 3600) / 60)).padStart(2, '0')
  return hours + ' h ' + minutes + ' min'
}

function UnlockedContactCard({provider, grant, compact = false}) {
  const {whatsappPhone, whatsappUrl, callPhone} = grant.contact
  const [remaining, setRemaining] = useState(() => formatRemaining(grant.expiresAt))
  const [notice, setNotice] = useState('')
  useEffect(() => {
    const timer = window.setInterval(() => setRemaining(formatRemaining(grant.expiresAt)), 30000)
    return () => window.clearInterval(timer)
  }, [grant.expiresAt])
  const notify = (message) => { setNotice(message); window.setTimeout(() => setNotice(''), 2200) }
  const copy = async () => {
    try { await navigator.clipboard.writeText(whatsappPhone); notify('Numéro copié') }
    catch { notify('Copie non disponible dans ce navigateur') }
  }
  if (compact) return <div><div className="rounded-xl bg-blue-50 p-3"><div className="flex items-start justify-between gap-2"><p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">Prestataire disponible</p><p className="shrink-0 text-[9px] text-slate-500">Réf. <span className="font-mono text-slate-800">{grant.reference}</span></p></div><div className="mt-2 flex items-center gap-2.5"><img src={technicianImage} alt="" className="size-10 shrink-0 rounded-lg object-cover"/><div className="min-w-0"><p className="truncate text-sm font-extrabold text-slate-950">{provider.name}</p><p className="truncate text-[10px] leading-4 text-slate-600">{provider.category} • {provider.district}, {provider.city}</p></div></div><div className="mt-2.5 flex items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-2 shadow-sm ring-1 ring-slate-100"><p className="whitespace-nowrap text-[15px] font-extrabold tracking-tight text-slate-950">{whatsappPhone}</p><button type="button" onClick={copy} className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-[11px] font-bold text-blue-700 outline-none focus-visible:ring-2 focus-visible:ring-blue-600"><Copy size={13}/>Copier</button></div></div><a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-emerald-700 px-2 text-[11px] font-bold text-white shadow-sm outline-none transition hover:bg-emerald-800 focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 sm:text-xs"><MessageCircle size={16}/>Ouvrir la discussion WhatsApp directe</a>{callPhone && <a href={'tel:' + callPhone} className="mt-2 inline-flex h-10 w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-2 text-[11px] font-semibold text-slate-800 shadow-sm outline-none transition hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-blue-600 sm:text-xs"><Phone className="text-blue-600" size={16}/>Lancer l’appel téléphonique classique</a>}<div className="mt-3 flex items-center justify-between gap-2 rounded-lg bg-blue-50 px-2.5 py-2 text-[10px] text-slate-600"><span className="inline-flex items-center gap-1"><Clock3 className="text-emerald-600" size={13}/>Accès actif :</span><strong className="whitespace-nowrap text-slate-900">{remaining} restantes</strong></div><p className="min-h-4 pt-1 text-center text-[10px] font-semibold text-blue-700" role="status" aria-live="polite">{notice}</p></div>
  return <div className="rounded-3xl bg-white p-6 shadow-lg ring-1 ring-emerald-200 sm:p-8"><div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"><div><span className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-800"><Check size={15}/>Contact débloqué</span><h2 className="mt-4 text-2xl font-extrabold">{provider.name}</h2><p className="mt-1 text-sm text-slate-600">Contact réservé à votre usage personnel.</p></div><span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600"><Clock3 size={17}/>{remaining} restantes</span></div><p className="mt-7 break-words text-3xl font-black tracking-tight text-slate-950">{whatsappPhone}</p><div className="mt-6 grid gap-3 sm:grid-cols-3"><button type="button" onClick={copy} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-3 text-sm font-bold hover:bg-slate-50"><Copy size={17}/>Copier</button><a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-700"><MessageCircle size={17}/>WhatsApp</a>{callPhone && <a href={'tel:' + callPhone} className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white hover:bg-blue-700"><Phone size={17}/>Appeler</a>}</div><p className="mt-4 min-h-5 text-center text-xs font-semibold text-blue-700" role="status" aria-live="polite">{notice}</p><p className="mt-2 text-xs leading-5 text-slate-500">Accès temporaire. Référence : {grant.reference}</p></div>
}
export default UnlockedContactCard
