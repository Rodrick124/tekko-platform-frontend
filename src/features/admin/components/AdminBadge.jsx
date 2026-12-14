const TONES = {
  neutral: 'bg-slate-100 text-slate-700',
  info: 'bg-blue-50 text-blue-700',
  success: 'bg-emerald-50 text-emerald-700',
  warning: 'bg-amber-100 text-amber-900',
  danger: 'bg-rose-50 text-rose-700',
}
function AdminBadge({ tone = 'neutral', children }) { return <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${TONES[tone]}`}>{children}</span> }
export default AdminBadge
