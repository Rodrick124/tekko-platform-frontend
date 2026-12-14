import { useId } from 'react'

function AdminPanel({ title, text, children }) {
  const id = useId()
  return <section aria-labelledby={id} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6"><h2 id={id} className="text-lg font-bold">{title}</h2>{text && <p className="mt-1 text-sm leading-6 text-slate-600">{text}</p>}<div className="mt-4">{children}</div></section>
}
export default AdminPanel
