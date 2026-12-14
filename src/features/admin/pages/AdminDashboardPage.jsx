import AsyncState from '../../../components/common/AsyncState.jsx'
import { ROUTES } from '../../../constants/routes.js'
import useApi from '../../../hooks/useApi.js'
import adminService from '../../../services/adminService.js'
import formatCurrency from '../../../utils/formatCurrency.js'
import formatDate from '../../../utils/formatDate.js'
import AdminHeader from '../components/AdminHeader.jsx'
import AdminPage from '../components/AdminPage.jsx'
import AdminStatCard from '../components/AdminStatCard.jsx'
import { PROVIDER_STATUSES } from '../providerOptions.js'

function Group({ title, children }) {
  return <section><h2 className="mb-3 text-lg font-bold">{title}</h2><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{children}</div></section>
}

function Dashboard({ data }) {
  const { today } = data
  return <>
    {/* Midday keeps the same date in every time zone. */}
    <Group title={`Aujourd’hui, ${formatDate(`${today.date}T12:00:00`)}`}>
      <AdminStatCard label="Paiements confirmés" value={today.confirmedPayments}/>
      <AdminStatCard label="Revenu brut, avant remboursements" value={formatCurrency(today.grossRevenueBeforeRefunds.amount)}/>
    </Group>
    <Group title="À traiter">
      <AdminStatCard label="Paiements à vérifier" value={data.paymentsToReview} highlight={data.paymentsToReview > 0}/>
      <AdminStatCard label="Déblocages à vérifier" value={data.unlocksToReview} highlight={data.unlocksToReview > 0}/>
      <AdminStatCard label="Nouveaux messages" value={data.newContactMessages} highlight={data.newContactMessages > 0}/>
      <AdminStatCard label="Paiements en cours" value={data.openPayments}/>
    </Group>
    <Group title="Prestataires">{Object.entries(PROVIDER_STATUSES).map(([status, label]) => <AdminStatCard key={status} label={label} value={data.providers[status]} to={`${ROUTES.adminProviders}?statut=${status}`}/>)}</Group>
    <Group title="Clients">
      <AdminStatCard label="Comptes clients" value={data.clients}/>
      <AdminStatCard label="Accès actifs" value={data.activeUnlocks}/>
    </Group>
  </>
}

function AdminDashboardPage() {
  const { data, error, loading, reload } = useApi('admin-dashboard', adminService.getDashboard)
  return <AdminPage><AdminHeader title="Tableau de bord"><button type="button" onClick={reload} disabled={loading} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-bold hover:bg-slate-50 disabled:opacity-60">Actualiser</button></AdminHeader><AsyncState loading={loading} error={error} onRetry={reload}>{data && <Dashboard data={data}/>}</AsyncState></AdminPage>
}
export default AdminDashboardPage
