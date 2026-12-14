import { lazy, Suspense } from 'react'
import AsyncState from '../../../components/common/AsyncState.jsx'
import LoadingState from '../../../components/common/LoadingState.jsx'
import useLastData from '../../../hooks/useLastData.js'
import formatCurrency from '../../../utils/formatCurrency.js'
import formatDate from '../../../utils/formatDate.js'
import formatNumber from '../../../utils/formatNumber.js'
import formatPercent from '../../../utils/formatPercent.js'
import AdminPanel from './AdminPanel.jsx'
import RevenueBreakdown from './RevenueBreakdown.jsx'

const UnlocksChart = lazy(() => import('./UnlocksChart.jsx'))
const METHODS = { mtn: 'MTN Mobile Money', orange: 'Orange Money' }

function Figure({ label, value, note }) {
  return <div><dt className="text-sm text-slate-600">{label}</dt><dd className="mt-1 text-xl font-bold sm:text-2xl">{value}</dd>{note && <dd className="mt-1 text-xs text-slate-600">{note}</dd>}</div>
}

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
    <section className="mt-8">
      <h3 className="font-bold">Déblocages par jour</h3>
      {unlocks ? <>
        <div className="mt-3 h-64"><Suspense fallback={<LoadingState/>}><UnlocksChart days={unlocksByDay}/></Suspense></div>
        <details className="mt-3 text-sm"><summary className="w-fit cursor-pointer font-semibold text-blue-700">Voir les chiffres par jour</summary>
          <div className="mt-3 max-h-64 max-w-sm overflow-y-auto" tabIndex={0} role="region" aria-label="Déblocages par jour, en chiffres"><table className="w-full text-left"><caption className="sr-only">Déblocages par jour</caption><thead className="sticky top-0 bg-white text-xs text-slate-600"><tr><th scope="col" className="py-2 font-semibold">Date</th><th scope="col" className="py-2 pr-3 text-right font-semibold">Déblocages</th></tr></thead><tbody>{unlocksByDay.map(({ date, count }) => <tr key={date} className="border-t border-slate-100"><th scope="row" className="py-2 font-normal">{formatDate(`${date}T12:00:00`)}</th><td className="py-2 pr-3 text-right tabular-nums">{count}</td></tr>)}</tbody></table></div>
        </details>
      </> : <p className="mt-3 text-sm text-slate-600">Aucun déblocage sur cette période.</p>}
    </section>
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
