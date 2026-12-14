import formatCurrency from '../../../utils/formatCurrency.js'
import formatPercent from '../../../utils/formatPercent.js'

/** `rows` holds analytics results, each with a `name`. The highest revenue comes first. */
function RevenueBreakdown({ title, nameLabel, rows }) {
  const sorted = [...rows].sort((a, b) => b.grossRevenue - a.grossRevenue)
  const highest = sorted[0]?.grossRevenue ?? 0
  return <section>
    <h3 className="font-bold">{title}</h3>
    {sorted.length ? <table className="mt-3 w-full text-left text-sm">
      <caption className="sr-only">{title}</caption>
      <thead className="text-xs text-slate-600"><tr><th scope="col" className="pb-2 font-semibold">{nameLabel}</th><th scope="col" className="pb-2 pl-3 text-right font-semibold">Revenu brut</th><th scope="col" className="pb-2 pl-3 text-right font-semibold">Réussite</th></tr></thead>
      <tbody>{sorted.map((row) => <tr key={row.name} className="border-t border-slate-100 align-top">
        <th scope="row" className="w-full py-3 font-semibold wrap-anywhere">{row.name}<span className="mt-2 block h-1.5" aria-hidden="true">{row.grossRevenue > 0 && <span className="block h-full min-w-1 rounded-r bg-blue-600" style={{ width: `${(row.grossRevenue / highest) * 100}%` }}/>}</span></th>
        <td className="whitespace-nowrap py-3 pl-3 text-right tabular-nums">{formatCurrency(row.grossRevenue)}</td>
        <td className="whitespace-nowrap py-3 pl-3 text-right tabular-nums text-slate-600">{formatPercent(row.successRate)}</td>
      </tr>)}</tbody>
    </table> : <p className="mt-3 text-sm text-slate-600">Aucun paiement sur cette période.</p>}
  </section>
}
export default RevenueBreakdown
