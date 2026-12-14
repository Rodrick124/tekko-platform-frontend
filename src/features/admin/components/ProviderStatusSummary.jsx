import { Link } from 'react-router-dom'
import { ROUTES } from '../../../constants/routes.js'
import formatNumber from '../../../utils/formatNumber.js'
import { PROVIDER_STATUSES } from '../providerOptions.js'

const COLORS = { published: 'bg-emerald-600', draft: 'bg-blue-600', suspended: 'bg-amber-600', archived: 'bg-slate-500' }

/** `counts` holds the number of providers for each status. */
function ProviderStatusSummary({ counts }) {
  const statuses = Object.keys(COLORS)
  return <>
    <div aria-hidden="true" className="flex h-2 gap-0.5 empty:rounded-full empty:bg-slate-200">{statuses.filter((status) => counts[status] > 0).map((status) => <span key={status} className={`min-w-1 first:rounded-l-full last:rounded-r-full ${COLORS[status]}`} style={{ flex: `${counts[status]} 1 0` }}/>)}</div>
    <ul className="mt-4 grid gap-x-6 sm:grid-cols-2">{statuses.map((status) => <li key={status}><Link to={`${ROUTES.adminProviders}?statut=${status}`} className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-2.5 text-sm hover:bg-slate-50"><span aria-hidden="true" className={`size-2.5 rounded-full ${COLORS[status]}`}/><span className="font-semibold text-blue-700">{PROVIDER_STATUSES[status]}</span><strong className="ml-auto text-base tabular-nums">{formatNumber(counts[status])}</strong></Link></li>)}</ul>
  </>
}
export default ProviderStatusSummary
