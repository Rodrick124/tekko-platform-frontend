import { ArrowLeft, LockKeyhole } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import AsyncState from '../../../components/common/AsyncState.jsx'
import { ROUTES } from '../../../constants/routes.js'
import useApi from '../../../hooks/useApi.js'
import providerService from '../../../services/providerService.js'
import AccessUnavailable from '../components/AccessUnavailable.jsx'
import UnlockedContactCard from '../components/UnlockedContactCard.jsx'
import useAccess from '../hooks/useAccess.js'

// Payments are off for now. The form and pop-ups in ../components are kept for later, but are
// not used. This page only shows a contact that the client can already access.
function ProviderAccess({ providerId }) {
  const provider = useApi(providerId, (signal) => providerService.getById(providerId, signal))
  const access = useAccess(providerId)
  // Suspended providers have no public profile, but the access check still explains why.
  if (access.reason === 'provider_unavailable') return <AccessUnavailable reason={access.reason}/>
  return <AsyncState loading={access.loading || provider.loading} error={access.error ?? provider.error} onRetry={() => { access.reload(); provider.reload() }}>{provider.data && <><h1 className="text-3xl font-extrabold">{provider.data.name}</h1><p className="mt-2 text-sm text-slate-600">{provider.data.category} • {provider.data.district}, {provider.data.city}</p><div className="mt-6">{access.grant ? <UnlockedContactCard provider={provider.data} grant={access.grant}/> : <AccessUnavailable reason={access.reason}/>}</div><Link to={`/prestataires/${provider.data.id}`} className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-blue-700"><ArrowLeft size={17}/>Voir le profil</Link></>}</AsyncState>
}

function PaymentPage() {
  const { providerId } = useParams()
  return <section className="mx-auto max-w-3xl px-4 py-10"><p className="mb-4 inline-flex items-center gap-2 rounded-full bg-blue-100 px-3 py-2 text-[10px] font-bold uppercase text-blue-700"><LockKeyhole size={13}/>Contact protégé</p><ProviderAccess key={providerId} providerId={providerId}/><div className="mt-6"><Link to={ROUTES.providers} className="text-sm font-semibold text-slate-600 hover:text-blue-700">Voir tous les prestataires</Link></div></section>
}
export default PaymentPage
