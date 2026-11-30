import { Link } from 'react-router-dom'
import EmptyState from '../../../components/common/EmptyState.jsx'
import formatCurrency from '../../../utils/formatCurrency.js'
import formatDate from '../../../utils/formatDate.js'

const STATUS_LABELS = {
  initializing: 'En cours',
  pending: 'En cours',
  confirmed: 'Confirmé',
  failed: 'Échoué',
  cancelled: 'Annulé',
}
const rowClass = 'flex flex-col justify-between gap-3 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:flex-row sm:items-center'

function getAccessLabel({ active, providerAvailable }) {
  if (!active) return 'Accès terminé'
  return providerAvailable ? 'Accès actif' : 'Prestataire indisponible'
}

export function UnlockList({ unlocks }) {
  if (!unlocks.length) return <EmptyState message="Aucun accès à afficher."/>
  return <ul className="space-y-3">{unlocks.map((unlock) => <li key={unlock.id} className={rowClass}><div><strong>{unlock.provider.name}</strong><p className="text-sm text-slate-600">{unlock.provider.category} • {unlock.provider.district}, {unlock.provider.city}</p><p className="mt-1 text-xs text-slate-500">{getAccessLabel(unlock)} — expiration : {formatDate(unlock.expiresAt)}</p></div>{unlock.active && unlock.providerAvailable && <Link to={`/contact-debloque/${unlock.provider.id}`} className="rounded-lg bg-blue-600 px-4 py-2 text-center text-sm font-bold text-white">Voir le contact</Link>}</li>)}</ul>
}

export function PaymentList({ payments }) {
  if (!payments.length) return <EmptyState message="Aucun paiement à afficher."/>
  return <ul className="space-y-3">{payments.map((payment) => <li key={payment.reference} className={rowClass}><div><strong>{payment.provider.name}</strong><p className="text-sm text-slate-600">{formatDate(payment.createdAt)} • {STATUS_LABELS[payment.status] ?? payment.status}{payment.isOpen && !['initializing', 'pending'].includes(payment.status) ? ' — vérification en cours' : ''}</p><p className="mt-1 font-mono text-xs text-slate-500">{payment.reference}</p></div><div className="flex items-center gap-4"><strong>{formatCurrency(payment.amount)}</strong><Link to={`/paiement/statut/${payment.reference}`} className="text-sm font-bold text-blue-700">Détails</Link></div></li>)}</ul>
}
