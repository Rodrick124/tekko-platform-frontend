import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import AsyncState from '../../../components/common/AsyncState.jsx'
import useApi from '../../../hooks/useApi.js'
import useLastData from '../../../hooks/useLastData.js'
import adminService from '../../../services/adminService.js'
import { addDays, countDays, formatDay, getLastDays, getToday, isDay } from '../../../utils/days.js'
import formatCurrency from '../../../utils/formatCurrency.js'
import formatNumber from '../../../utils/formatNumber.js'
import formatPercent from '../../../utils/formatPercent.js'
import FormError from '../../auth/components/FormError.jsx'
import AdminButton from '../components/AdminButton.jsx'
import AdminField from '../components/AdminField.jsx'
import AdminHeader from '../components/AdminHeader.jsx'
import AdminPage from '../components/AdminPage.jsx'
import AdminPanel from '../components/AdminPanel.jsx'
import Figure from '../components/Figure.jsx'
import RevenueBreakdown from '../components/RevenueBreakdown.jsx'
import UnlocksReport from '../components/UnlocksReport.jsx'
import { METHODS } from '../paymentOptions.js'

const PRESETS = [7, 30, 90, 365]
const DEFAULT_DAYS = 30
const MAX_DAYS = 366

const signed = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1, signDisplay: 'exceptZero' })

function getRangeError(from, to) {
  if (!isDay(from) || !isDay(to)) return 'Choisissez deux dates valides.'
  if (from > to) return 'La date de début doit précéder la date de fin.'
  if (countDays(from, to) > MAX_DAYS) return `La période ne doit pas dépasser ${MAX_DAYS} jours.`
  return null
}

/** Set `isRate` to give the difference in points. There is no change to show from zero. */
function compare(current, previous, format, isRate = false) {
  const text = `Période précédente : ${format(previous)}`
  if (current === null || !previous) return text
  const change = isRate ? `${signed.format((current - previous) * 100)}\u00a0points` : `${signed.format((current / previous - 1) * 100)}\u00a0%`
  return `${text} (${change})`
}

function RangeForm({ range, onChange }) {
  const [error, setError] = useState(null)
  const apply = (next) => {
    const problem = getRangeError(next.from, next.to)
    setError(problem)
    if (!problem) onChange(next)
  }
  const submit = (event) => {
    event.preventDefault()
    apply(Object.fromEntries(new FormData(event.currentTarget)))
  }
  return <div>
    <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
      <div role="group" aria-label="Périodes courantes" className="inline-flex rounded-lg bg-slate-200/70 p-1 text-sm font-semibold">{PRESETS.map((days) => {
        const preset = getLastDays(days)
        const isCurrent = preset.from === range.from && preset.to === range.to
        return <button key={days} type="button" aria-pressed={isCurrent} onClick={() => apply(preset)} className={`rounded-md px-3 py-2 ${isCurrent ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}>{days === 365 ? '1 an' : `${days} jours`}</button>
      })}</div>
      {/* The key shows the new dates after a preset is chosen. */}
      <form key={`${range.from}:${range.to}`} onSubmit={submit} noValidate className="flex flex-wrap items-end gap-3"><AdminField label="Du" name="from" type="date" max={getToday()} defaultValue={range.from}/><AdminField label="Au" name="to" type="date" max={getToday()} defaultValue={range.to}/><AdminButton type="submit">Afficher</AdminButton></form>
    </div>
    <FormError>{error}</FormError>
  </div>
}

function Report({ data, previous }) {
  const { grossRevenueBeforeRefunds: revenue, paymentSuccess, unlocksByDay } = data
  const countUnlocks = (report) => report.unlocksByDay.reduce((total, { count }) => total + count, 0)
  const unlocks = countUnlocks(data)
  return <div className="space-y-6">
    <AdminPanel title="Résultats" text="Le revenu compte les paiements confirmés pendant la période. Le taux de réussite porte sur les paiements créés pendant la période."><dl className="grid grid-cols-2 gap-x-6 gap-y-5 xl:grid-cols-4">
      <Figure label="Revenu brut" value={formatCurrency(revenue.amount)} note="Avant remboursements" comparison={previous && compare(revenue.amount, previous.grossRevenueBeforeRefunds.amount, formatCurrency)}/>
      <Figure label="Paiements confirmés" value={formatNumber(revenue.paymentsConfirmedInPeriod)} comparison={previous && compare(revenue.paymentsConfirmedInPeriod, previous.grossRevenueBeforeRefunds.paymentsConfirmedInPeriod, formatNumber)}/>
      <Figure label="Taux de réussite" value={formatPercent(paymentSuccess.successRate)} note={paymentSuccess.paymentsCreatedInPeriod ? `${formatNumber(paymentSuccess.createdPaymentsConfirmed)} sur ${formatNumber(paymentSuccess.paymentsCreatedInPeriod)} paiements créés` : 'Aucun paiement créé'} comparison={previous && compare(paymentSuccess.successRate, previous.paymentSuccess.successRate, formatPercent, true)}/>
      <Figure label="Déblocages" value={formatNumber(unlocks)} comparison={previous && compare(unlocks, countUnlocks(previous), formatNumber)}/>
    </dl></AdminPanel>
    <AdminPanel title="Évolution"><UnlocksReport days={unlocksByDay}/></AdminPanel>
    <AdminPanel title="Répartition des paiements" text="« Créés » compte tous les paiements commencés pendant la période, même s’ils n’ont pas abouti."><div className="space-y-8">
      <RevenueBreakdown detailed title="Par opérateur" nameLabel="Opérateur" rows={data.byMethod.map((row) => ({ ...row, name: METHODS[row.method] ?? row.method }))}/>
      <RevenueBreakdown detailed title="Par catégorie" nameLabel="Catégorie" rows={data.byCategory.map((row) => ({ ...row, name: row.category }))}/>
    </div></AdminPanel>
  </div>
}

/** Loads both reports together. If only the comparison fails, the report is shown without it. */
async function loadReports(range, previousRange, signal) {
  const [current, previous] = await Promise.all([
    adminService.getAnalytics(range, signal),
    adminService.getAnalytics(previousRange, signal).catch(() => null),
  ])
  return { data: { current: current.data, previous: previous?.data ?? null } }
}

function AdminAnalyticsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const requested = { from: searchParams.get('du'), to: searchParams.get('au') }
  const range = getRangeError(requested.from, requested.to) ? getLastDays(DEFAULT_DAYS) : requested
  const previousRange = { from: addDays(range.from, -countDays(range.from, range.to)), to: addDays(range.from, -1) }

  const { data, error, loading, reload } = useApi(`analytics:${range.from}:${range.to}`, (signal) => loadReports(range, previousRange, signal))
  const reports = useLastData(data)

  return <AdminPage>
    <AdminHeader title="Analytique" text={`Du ${formatDay(range.from)} au ${formatDay(range.to)}`}/>
    <RangeForm range={range} onChange={({ from, to }) => setSearchParams({ du: from, au: to })}/>
    <AsyncState loading={loading && !reports} error={error} onRetry={reload}>{reports && <div aria-busy={loading} className={loading ? 'opacity-50' : ''}><Report data={reports.current} previous={reports.previous}/></div>}</AsyncState>
  </AdminPage>
}
export default AdminAnalyticsPage
