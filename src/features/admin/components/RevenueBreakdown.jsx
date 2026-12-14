import formatCurrency from '../../../utils/formatCurrency.js'
import formatNumber from '../../../utils/formatNumber.js'
import formatPercent from '../../../utils/formatPercent.js'

const headClass = 'whitespace-nowrap pb-2 pl-3 text-right font-semibold'
const cellClass = 'whitespace-nowrap py-3 pl-3 text-right tabular-nums'

/**
 * `rows` holds analytics results, each with a `name`. The highest revenue comes first.
 * `detailed` adds the numbers of payments.
 */
function RevenueBreakdown({ title, nameLabel, rows, detailed = false }) {
  const sorted = [...rows].sort((a, b) => b.grossRevenue - a.grossRevenue)
  const highest = sorted[0]?.grossRevenue ?? 0
  return <section>
    <h3 className="font-bold">{title}</h3>
    {sorted.length ? <div className="mt-3 overflow-x-auto"><table className="w-full text-left text-sm">
      <caption className="sr-only">{title}</caption>
      <thead className="text-xs text-slate-600"><tr><th scope="col" className="pb-2 font-semibold">{nameLabel}</th><th scope="col" className={headClass}>Revenu brut</th>{detailed && <><th scope="col" className={headClass}>Confirmés</th><th scope="col" className={headClass}>Créés</th></>}<th scope="col" className={headClass}>Réussite</th></tr></thead>
      <tbody>{sorted.map((row) => <tr key={row.name} className="border-t border-slate-100 align-top">
        <th scope="row" className={`w-full py-3 font-semibold ${detailed ? 'min-w-36' : 'wrap-anywhere'}`}>{row.name}<span className="mt-2 block h-1.5" aria-hidden="true">{row.grossRevenue > 0 && <span className="block h-full min-w-1 rounded-r bg-blue-600" style={{ width: `${(row.grossRevenue / highest) * 100}%` }}/>}</span></th>
        <td className={cellClass}>{formatCurrency(row.grossRevenue)}</td>
        {detailed && <><td className={cellClass}>{formatNumber(row.paymentsConfirmedInPeriod)}</td><td className={cellClass}>{formatNumber(row.paymentsCreatedInPeriod)}</td></>}
        <td className={`${cellClass} text-slate-600`}>{formatPercent(row.successRate)}</td>
      </tr>)}</tbody>
    </table></div> : <p className="mt-3 text-sm text-slate-600">Aucun paiement sur cette période.</p>}
  </section>
}
export default RevenueBreakdown
