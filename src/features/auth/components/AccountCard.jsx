function AccountCard({ title, text, children }) {
  return <section className="px-4 py-12"><div className="mx-auto max-w-md rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8"><h1 className="text-2xl font-bold">{title}</h1>{text && <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>}<div className="mt-6">{children}</div></div></section>
}
export default AccountCard
