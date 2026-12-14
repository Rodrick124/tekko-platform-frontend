import AsyncState from '../../../components/common/AsyncState.jsx'
import useLastData from '../../../hooks/useLastData.js'
import formatCurrency from '../../../utils/formatCurrency.js'
import formatNumber from '../../../utils/formatNumber.js'
import formatPercent from '../../../utils/formatPercent.js'
import { METHODS } from '../paymentOptions.js'
import AdminPanel from './AdminPanel.jsx'
import Figure from './Figure.jsx'
import RevenueBreakdown from './RevenueBreakdown.jsx'
import UnlocksReport from './UnlocksReport.jsx'

function Activity({ data }) {
  const { grossRevenueBeforeRefunds: revenue, paymentSuccess, unlocksByDay } = data
  const unlocks = unlocksByDay.reduce((total, { count }) => total + count, 0)
  return <>
    <dl className="grid grid-cols-2 gap-x-6 gap-y-5 xl:grid-cols-4">
      <Figure label="Revenu brut" value={formatCurrency(revenue.amount)} note="Avant remboursements"/>
      <Figure label="Paiements confirmés" value={formatNumber(revenue.paymentsConfirmedInPeriod)}/>
      <Figure label="Taux de réussite" value={formatPercent(paymentSuccess.successRate)} note={paymentSuccess.paymentsCreatedInPeriod ? `${formatNumber(paymentSuccess.createdPaymentsConfirmed)} sur ${formatNumber(paymentSuccess.paymentsCreatedInPeriod)} paiements créés` : 'Aucun paiement créé'}/>
      <Figure label="Déblocages" value={formatNumber(unlocks)}/>
    </dl>
    <div className="mt-8"><UnlocksReport days={unlocksByDay}/></div>
    <div className="mt-8 grid gap-8 xl:grid-cols-2">
      <RevenueBreakdown title="Par opérateur" nameLabel="Opérateur" rows={data.byMethod.map((row) => ({ ...row, name: METHODS[row.method] ?? row.method }))}/>
      <RevenueBreakdown title="Par catégorie" nameLabel="Catégorie" rows={data.byCategory.map((row) => ({ ...row, name: row.category }))}/>
    </div>
  </>
}

/** `periods` lists the available numbers of days, and `analytics` is the useApi result. */
function ActivityPanel({ analytics, periods, period, onPeriodChange }) {
  const { error, loading, reload } = analytics
  const data = useLastData(analytics.data)
  return <AdminPanel title="Activité" text="Le revenu compte les paiements confirmés pendant la période. Le taux de réussite porte sur les paiements créés pendant la période.">
    <div role="group" aria-label="Période" className="mb-6 inline-flex rounded-lg bg-slate-100 p-1 text-sm font-semibold">{periods.map((days) => <button key={days} type="button" aria-pressed={days === period} onClick={() => onPeriodChange(days)} className={`rounded-md px-3 py-2 ${days === period ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}>{days} jours</button>)}</div>
    <AsyncState loading={loading && !data} error={error} onRetry={reload}>{data && <div aria-busy={loading} className={loading ? 'opacity-50' : ''}><Activity data={data}/></div>}</AsyncState>
  </AdminPanel>
}
export default ActivityPanel
