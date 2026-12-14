import formatDateTime from '../../../utils/formatDateTime.js'
import { EVENT_SOURCES, EVENT_TYPES, OPERATOR_STATUSES, PAYMENT_STATUSES, REVIEW_REASONS } from '../paymentOptions.js'

const REASONS = { REFUSED: 'refusé', EXPIRED: 'délai dépassé', ERROR: 'erreur', access_active: 'le client a déjà un accès actif', provider_unavailable: 'prestataire indisponible' }

function describe({ type, reasonCode, fromStatus, toStatus, fromOperatorStatus, toOperatorStatus }) {
  const reason = reasonCode && ((type === 'review_required' && REVIEW_REASONS[reasonCode]?.label) || REASONS[reasonCode] || reasonCode)
  return [
    reason && `Motif : ${reason}`,
    fromStatus && fromStatus !== toStatus && `Statut : ${PAYMENT_STATUSES[fromStatus]} → ${PAYMENT_STATUSES[toStatus]}`,
    fromOperatorStatus && fromOperatorStatus !== toOperatorStatus && `Opérateur : ${OPERATOR_STATUSES[fromOperatorStatus]} → ${OPERATOR_STATUSES[toOperatorStatus]}`,
  ].filter(Boolean)
}

/** Events go from oldest to newest. */
function PaymentHistory({ events }) {
  return <ol className="space-y-5 border-l-2 border-slate-200 pl-5">{events.map((event, index) => <li key={index} className="relative text-sm"><span aria-hidden="true" className="absolute -left-[1.625rem] top-1.5 size-2.5 rounded-full bg-blue-600 ring-4 ring-white"/><strong>{EVENT_TYPES[event.type] ?? event.type}</strong><p className="text-xs text-slate-600"><time dateTime={event.createdAt}>{formatDateTime(event.createdAt)}</time>, {EVENT_SOURCES[event.source] ?? event.source}</p>{describe(event).map((line) => <p key={line} className="mt-1 text-slate-700">{line}</p>)}</li>)}</ol>
}
export default PaymentHistory
