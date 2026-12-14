import { lazy, Suspense } from 'react'
import LoadingState from '../../../components/common/LoadingState.jsx'
import { formatDay } from '../../../utils/days.js'
import formatNumber from '../../../utils/formatNumber.js'

const UnlocksChart = lazy(() => import('./UnlocksChart.jsx'))
// With more days than this, the bars would be too thin to read.
const MAX_DAILY_BARS = 92

/** The last week can be shorter. `to` is its last day. */
function groupByWeek(days) {
  return Array.from({ length: Math.ceil(days.length / 7) }, (_, index) => {
    const week = days.slice(index * 7, index * 7 + 7)
    return { date: week[0].date, to: week.at(-1).date, count: week.reduce((total, { count }) => total + count, 0) }
  })
}

/** A chart of the API's `unlocksByDay`, with the same numbers in a table. */
function UnlocksReport({ days }) {
  const isWeekly = days.length > MAX_DAILY_BARS
  const title = isWeekly ? 'Déblocages par semaine' : 'Déblocages par jour'
  return <section>
    <h3 className="font-bold">{title}</h3>
    {days.some(({ count }) => count > 0) ? <>
      <div className="mt-3 h-64"><Suspense fallback={<LoadingState/>}><UnlocksChart title={title} bars={isWeekly ? groupByWeek(days) : days}/></Suspense></div>
      <details className="mt-3 text-sm"><summary className="w-fit cursor-pointer font-semibold text-blue-700">Voir les chiffres par jour</summary>
        <div className="mt-3 max-h-64 max-w-sm overflow-y-auto" tabIndex={0} role="region" aria-label="Déblocages par jour, en chiffres"><table className="w-full text-left"><caption className="sr-only">Déblocages par jour</caption><thead className="sticky top-0 bg-white text-xs text-slate-600"><tr><th scope="col" className="py-2 font-semibold">Date</th><th scope="col" className="py-2 pr-3 text-right font-semibold">Déblocages</th></tr></thead><tbody>{days.map(({ date, count }) => <tr key={date} className="border-t border-slate-100"><th scope="row" className="py-2 font-normal">{formatDay(date)}</th><td className="py-2 pr-3 text-right tabular-nums">{formatNumber(count)}</td></tr>)}</tbody></table></div>
      </details>
    </> : <p className="mt-3 text-sm text-slate-600">Aucun déblocage sur cette période.</p>}
  </section>
}
export default UnlocksReport
