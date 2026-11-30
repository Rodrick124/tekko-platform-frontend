import { ShieldAlert } from 'lucide-react'

const MESSAGES = {
  not_unlocked: 'Vous n’avez pas encore accès à ce contact.',
  expired: 'Votre accès à ce contact est terminé.',
  provider_unavailable: 'Ce prestataire n’est pas disponible actuellement. Si vous avez déjà payé, conservez votre référence de paiement.',
}

function AccessUnavailable({ reason }) {
  return <div className="rounded-2xl bg-white p-7 text-center shadow-sm ring-1 ring-slate-200"><span className="mx-auto grid size-14 place-items-center rounded-full bg-blue-100 text-blue-700"><ShieldAlert size={26}/></span><h2 className="mt-4 text-xl font-bold">{reason === 'provider_unavailable' ? 'Prestataire indisponible' : 'Le paiement n’est pas encore disponible'}</h2><p className="mt-2 text-sm leading-6 text-slate-600">{MESSAGES[reason] ?? MESSAGES.not_unlocked}</p>{reason !== 'provider_unavailable' && <p className="mt-2 text-sm leading-6 text-slate-600">Le paiement mobile sera proposé prochainement. Aucun paiement ne peut être effectué pour le moment.</p>}</div>
}
export default AccessUnavailable
