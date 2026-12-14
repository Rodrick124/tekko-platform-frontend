/** A key number. Use it inside a <dl>. */
function Figure({ label, value, note, comparison }) {
  return <div><dt className="text-sm text-slate-600">{label}</dt><dd className="mt-1 text-xl font-bold sm:text-2xl">{value}</dd>{note && <dd className="mt-1 text-xs text-slate-600">{note}</dd>}{comparison && <dd className="mt-1 text-xs text-slate-600">{comparison}</dd>}</div>
}
export default Figure
