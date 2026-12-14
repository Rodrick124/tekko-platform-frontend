import { useId } from 'react'
import FormError from '../../auth/components/FormError.jsx'

const inputClass = 'w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20'

/** A labelled input. Use `as` for a "textarea" or "select". */
function AdminField({ as: Control = 'input', label, hint, error, className = '', ...props }) {
  const id = useId()
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ')
  return <div className={className}><label htmlFor={id} className="mb-1 block text-xs font-bold text-slate-700">{label}</label><Control id={id} aria-invalid={Boolean(error)} aria-describedby={describedBy || undefined} className={inputClass} {...props}/>{hint && <p id={`${id}-hint`} className="mt-1 text-xs text-slate-500">{hint}</p>}<FormError id={`${id}-error`}>{error}</FormError></div>
}
export default AdminField
