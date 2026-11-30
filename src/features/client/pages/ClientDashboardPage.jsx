import AsyncState from '../../../components/common/AsyncState.jsx'
import useApi from '../../../hooks/useApi.js'
import userService from '../../../services/userService.js'
import formatCurrency from '../../../utils/formatCurrency.js'
import { PaymentList, UnlockList } from '../components/ActivityLists.jsx'
import ClientPage from '../components/ClientPage.jsx'

function Dashboard({ data }) {
  const { totals } = data
  const cards = [
    ['Accès actifs', totals.activeUnlocks],
    ['Total des accès', totals.unlocks],
    ['Paiements confirmés', totals.confirmedPayments],
    ['Montant dépensé', formatCurrency(totals.amountSpent.amount)],
  ]
  return <><dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{cards.map(([label, value]) => <div key={label} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><dt className="text-xs text-slate-500">{label}</dt><dd className="mt-1 text-2xl font-bold">{value}</dd></div>)}</dl><h2 className="mb-4 mt-10 text-xl font-bold">Accès actifs</h2><UnlockList unlocks={data.activeUnlocks}/><h2 className="mb-4 mt-10 text-xl font-bold">Paiements récents</h2><PaymentList payments={data.recentPayments}/></>
}

function ClientDashboardPage() {
  const { data, error, loading, reload } = useApi('dashboard', userService.getDashboard)
  return <ClientPage title="Tableau de bord client"><AsyncState loading={loading} error={error} onRetry={reload}>{data && <Dashboard data={data}/>}</AsyncState></ClientPage>
}
export default ClientDashboardPage
