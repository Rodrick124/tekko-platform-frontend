/** `children` holds the page's main actions. */
function AdminHeader({ title = 'Administration', text, children }) {
  return <header className="flex flex-wrap items-center justify-between gap-4"><div className="min-w-0"><h1 className="text-2xl font-bold wrap-anywhere">{title}</h1>{text && <p className="mt-1 text-sm text-slate-600">{text}</p>}</div>{children}</header>
}
export default AdminHeader
