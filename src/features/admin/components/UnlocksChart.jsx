import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatDay } from '../../../utils/days.js'
import formatNumber from '../../../utils/formatNumber.js'

const shortDate = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' })
const tick = { fill: '#475569', fontSize: 12 }

function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const { date, to = date, count } = payload[0].payload
  return <div className="rounded-lg bg-white px-3 py-2 text-sm shadow-lg ring-1 ring-slate-200"><strong className="block">{formatNumber(count)} déblocage{count > 1 ? 's' : ''}</strong><span className="text-xs text-slate-600">{to === date ? formatDay(date) : `Du ${formatDay(date)} au ${formatDay(to)}`}</span></div>
}

/**
 * Each bar has { date, count }, and { to } if it covers several days. Loaded separately, so that
 * visitors to the public site do not download the chart library.
 */
function UnlocksChart({ title, bars }) {
  return <ResponsiveContainer width="100%" height="100%">
    <BarChart data={bars} margin={{ top: 8, right: 0, bottom: 0, left: 0 }} barCategoryGap={2} title={title}>
      <CartesianGrid vertical={false} stroke="#e2e8f0"/>
      <XAxis dataKey="date" tickFormatter={(day) => shortDate.format(new Date(`${day}T12:00:00`))} tick={tick} tickLine={false} axisLine={{ stroke: '#cbd5e1' }} minTickGap={28} tickMargin={8}/>
      <YAxis allowDecimals={false} tickFormatter={formatNumber} tick={tick} tickLine={false} axisLine={false} width="auto"/>
      <Tooltip content={ChartTooltip} cursor={{ fill: '#f1f5f9' }} isAnimationActive={false}/>
      <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} maxBarSize={24} isAnimationActive={false}/>
    </BarChart>
  </ResponsiveContainer>
}
export default UnlocksChart
