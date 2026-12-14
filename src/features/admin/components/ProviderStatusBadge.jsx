import { PROVIDER_STATUSES } from '../providerOptions.js'

const COLORS = {
  draft: 'bg-slate-100 text-slate-700',
  published: 'bg-emerald-50 text-emerald-700',
  suspended: 'bg-amber-50 text-amber-800',
  archived: 'bg-slate-200 text-slate-600',
}
function ProviderStatusBadge({ status }) { return <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${COLORS[status]}`}>{PROVIDER_STATUSES[status]}</span> }
export default ProviderStatusBadge
