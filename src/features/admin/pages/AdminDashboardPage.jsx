import { CreditCard, LockKeyholeOpen, Mail, RefreshCw } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import AsyncState from '../../../components/common/AsyncState.jsx'
import useApi from '../../../hooks/useApi.js'
import useLastData from '../../../hooks/useLastData.js'
import adminService from '../../../services/adminService.js'
import formatCurrency from '../../../utils/formatCurrency.js'
import formatDate from '../../../utils/formatDate.js'
import formatNumber from '../../../utils/formatNumber.js'
import ActivityPanel from '../components/ActivityPanel.jsx'
import AdminHeader from '../components/AdminHeader.jsx'
import AdminPage from '../components/AdminPage.jsx'
import AdminPanel from '../components/AdminPanel.jsx'
import ProviderStatusSummary from '../components/ProviderStatusSummary.jsx'

const PERIODS = [7, 30, 90]
const DEFAULT_PERIOD = 30

/** The last `days` days, ending today. The API counts days in Cameroon time. */
function getRange(days) {
  const to = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Douala', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())
  const first = new Date(`${to}T12:00:00Z`)
  first.setUTCDate(first.getUTCDate() - days + 1)
  return { from: first.toISOString().slice(0, 10), to }
}

function Today({ data }) {
  const { today } = data
  const figures = [['Paiements confirmés', today.confirmedPayments], ['Paiements en cours', data.openPayments], ['Accès actifs', data.activeUnlocks]]
  return <section aria-labelledby="today-title" className="flex flex-col justify-between gap-8 rounded-2xl bg-blue-700 p-5 text-white sm:p-6">
    <div>
      {/* Midday keeps the same date in every time zone. */}
      <h2 id="today-title" className="text-lg font-bold">Aujourd’hui, {formatDate(`${today.date}T12:00:00`)}</h2>
      <p className="mt-5 text-4xl font-extrabold tracking-tight sm:text-5xl">{formatCurrency(today.grossRevenueBeforeRefunds.amount)}</p>
      <p className="mt-2 text-sm text-blue-100">Revenu brut, avant remboursements</p>
    </div>
    <dl className="grid grid-cols-3 gap-4 border-t border-white/25 pt-4">{figures.map(([label, value]) => <div key={label} className="flex flex-col justify-between gap-1"><dt className="text-sm text-blue-100">{label}</dt><dd className="text-xl font-bold">{formatNumber(value)}</dd></div>)}</dl>
  </section>
}

function ToReview({ data }) {
  const items = [
    { label: 'Paiements à vérifier', count: data.paymentsToReview, Icon: CreditCard },
    { label: 'Déblocages à vérifier', count: data.unlocksToReview, Icon: LockKeyholeOpen },
    { label: 'Nouveaux messages', count: data.newContactMessages, Icon: Mail },
  ]
  const total = items.reduce((sum, { count }) => sum + count, 0)
  return <AdminPanel title="À traiter" text={total ? `${total} élément${total > 1 ? 's' : ''} en attente` : 'Rien à traiter pour le moment.'}>
    <ul className="divide-y divide-slate-100">{items.map(({ label, count, Icon }) => <li key={label} className="flex items-center gap-3 py-3.5 text-sm"><Icon size={18} aria-hidden="true" className={count ? 'text-amber-700' : 'text-slate-400'}/><span className={count ? 'font-semibold' : 'text-slate-600'}>{label}</span><strong className={`ml-auto min-w-9 rounded-full px-2.5 py-1 text-center tabular-nums ${count ? 'bg-amber-100 text-amber-900' : 'font-semibold text-slate-600'}`}>{formatNumber(count)}</strong></li>)}</ul>
  </AdminPanel>
}

function AdminDashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const requestedPeriod = Number(searchParams.get('periode'))
  const period = PERIODS.includes(requestedPeriod) ? requestedPeriod : DEFAULT_PERIOD
  const range = getRange(period)

  const dashboard = useApi('admin-dashboard', adminService.getDashboard)
  const analytics = useApi(`admin-analytics:${range.from}:${range.to}`, (signal) => adminService.getAnalytics(range, signal))
  const data = useLastData(dashboard.data)
  const refreshing = dashboard.loading || analytics.loading

  const refresh = () => {
    dashboard.reload()
    analytics.reload()
  }
  const changePeriod = (days) => setSearchParams(days === DEFAULT_PERIOD ? {} : { periode: String(days) }, { replace: true })
  const status = { loading: dashboard.loading && !data, error: dashboard.error, onRetry: dashboard.reload }
  const busyProps = { 'aria-busy': dashboard.loading, className: dashboard.loading ? 'opacity-50' : '' }

  return <AdminPage>
    <AdminHeader title="Tableau de bord"><button type="button" onClick={refresh} disabled={refreshing} className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold hover:bg-slate-50 disabled:opacity-60"><RefreshCw size={16} aria-hidden="true" className={refreshing ? 'animate-spin' : ''}/>Actualiser</button></AdminHeader>
    <AsyncState {...status}>{data && <div {...busyProps}><div className="grid gap-6 xl:grid-cols-[3fr_2fr]"><Today data={data}/><ToReview data={data}/></div></div>}</AsyncState>
    <ActivityPanel analytics={analytics} periods={PERIODS} period={period} onPeriodChange={changePeriod}/>
    {data && !dashboard.error && <div {...busyProps}><div className="grid gap-6 xl:grid-cols-[3fr_2fr]">
      <AdminPanel title="Prestataires"><ProviderStatusSummary counts={data.providers}/></AdminPanel>
      <AdminPanel title="Clients"><p className="text-3xl font-bold">{formatNumber(data.clients)}</p><p className="mt-1 text-sm text-slate-600">Comptes clients</p></AdminPanel>
    </div></div>}
  </AdminPage>
}
export default AdminDashboardPage
