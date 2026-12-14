import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import formatDate from '../../../utils/formatDate.js'

const shortDate = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' })
// Midday keeps the same date in every time zone.
const atMidday = (day) => `${day}T12:00:00`
const tick = { fill: '#475569', fontSize: 12 }

function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const { date, count } = payload[0].payload
  return <div className="rounded-lg bg-white px-3 py-2 text-sm shadow-lg ring-1 ring-slate-200"><strong className="block">{count} déblocage{count > 1 ? 's' : ''}</strong><span className="text-xs text-slate-600">{formatDate(atMidday(date))}</span></div>
}

/** Loaded separately, so that visitors to the public site do not download the chart library. */
function UnlocksChart({ days }) {
  return <ResponsiveContainer width="100%" height="100%">
    <BarChart data={days} margin={{ top: 8, right: 0, bottom: 0, left: 0 }} barCategoryGap={2} title="Déblocages par jour">
      <CartesianGrid vertical={false} stroke="#e2e8f0"/>
      <XAxis dataKey="date" tickFormatter={(day) => shortDate.format(new Date(atMidday(day)))} tick={tick} tickLine={false} axisLine={{ stroke: '#cbd5e1' }} minTickGap={28} tickMargin={8}/>
      <YAxis allowDecimals={false} tick={tick} tickLine={false} axisLine={false} width="auto"/>
      <Tooltip content={ChartTooltip} cursor={{ fill: '#f1f5f9' }} isAnimationActive={false}/>
      <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} maxBarSize={24} isAnimationActive={false}/>
    </BarChart>
  </ResponsiveContainer>
}
export default UnlocksChart
