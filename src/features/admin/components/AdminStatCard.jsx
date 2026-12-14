import { Link } from 'react-router-dom'

/** `highlight` marks a value that needs attention. With `to`, the whole card is a link. */
function AdminStatCard({ label, value, to, highlight = false }) {
  const className = `block rounded-2xl bg-white p-5 shadow-sm ring-1 ${highlight ? 'ring-amber-400' : 'ring-slate-200'}`
  const content = <><span className="block text-xs text-slate-600">{label}</span><strong className={`mt-1 block text-2xl ${highlight ? 'text-amber-700' : ''}`}>{value}</strong></>
  return to ? <Link to={to} className={`${className} hover:ring-blue-500`}>{content}</Link> : <div className={className}>{content}</div>
}
export default AdminStatCard
