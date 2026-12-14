/** `children` holds the table rows. */
function AdminDataTable({ caption, headers, children }) {
  return <div className="overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-slate-200"><table className="w-full text-left text-sm"><caption className="sr-only">{caption}</caption><thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-600"><tr>{headers.map((header) => <th key={header} scope="col" className="whitespace-nowrap px-4 py-3 font-bold">{header}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{children}</tbody></table></div>
}
export default AdminDataTable
