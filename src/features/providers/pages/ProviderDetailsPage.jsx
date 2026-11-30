import { ArrowLeft, BadgeCheck, Clock3, LockKeyhole, MapPin, MessageCircle, Star } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import tekkoLogo from '../../../assets/images/branding/tekko-logo-header.png'
import AsyncState from '../../../components/common/AsyncState.jsx'
import { ROUTES } from '../../../constants/routes.js'
import useApi from '../../../hooks/useApi.js'
import providerService from '../../../services/providerService.js'

function ProviderProfile({ provider }) {
  return <article className="mt-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
    <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
      <img src={tekkoLogo} alt="" className="h-20 w-24 rounded-xl border border-blue-100 object-contain p-1"/>
      <div><h1 className="text-3xl font-extrabold">{provider.name}</h1><p className="mt-1 text-slate-600">{provider.category}</p><p className={`mt-2 text-xs font-bold ${provider.available ? 'text-emerald-700' : 'text-amber-700'}`}>{provider.available ? '● Disponible' : '● Disponible plus tard'}</p></div>
    </div>
    <div className="mt-6 flex flex-wrap gap-4 text-sm text-slate-600">
      <span className="inline-flex items-center gap-1"><MapPin size={16}/>{provider.district}, {provider.city}</span>
      <span className="inline-flex items-center gap-1 text-amber-700"><Star size={16}/>{provider.rating ?? 'Non noté'} ({provider.jobs} interventions)</span>
      {provider.eta && <span className="inline-flex items-center gap-1"><Clock3 size={16}/>Arrivée estimée : {provider.eta}</span>}
      {provider.verified && <span className="inline-flex items-center gap-1 text-emerald-700"><BadgeCheck size={16}/>Profil vérifié</span>}
    </div>
    <p className="mt-6 leading-7 text-slate-700">{provider.description}</p>
    <div className="mt-5 flex flex-wrap gap-2">{provider.services.map((service) => <span key={service} className="rounded bg-blue-50 px-3 py-1.5 text-xs text-blue-800">{service}</span>)}</div>
    <p className="mt-6 flex items-center gap-2 rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-600"><LockKeyhole size={16}/>Contact protégé — aucune coordonnée publique</p>
    <Link to={`/paiement/${provider.id}`} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#006056] px-5 py-3 text-sm font-bold text-white hover:bg-[#007b6e]"><MessageCircle size={18}/>Accéder au contact</Link>
  </article>
}

function ProviderDetailsPage() {
  const { id } = useParams()
  const { data, error, loading, reload } = useApi(id, (signal) => providerService.getById(id, signal))
  return <section className="mx-auto max-w-4xl px-4 py-10"><Link to={ROUTES.providers} className="inline-flex items-center gap-2 text-sm font-bold text-blue-700"><ArrowLeft size={17}/>Retour aux prestataires</Link><AsyncState loading={loading} error={error} onRetry={reload}>{data && <ProviderProfile provider={data}/>}</AsyncState></section>
}
export default ProviderDetailsPage
