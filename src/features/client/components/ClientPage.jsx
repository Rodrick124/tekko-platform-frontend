import { NavLink } from 'react-router-dom'
import { ROUTES } from '../../../constants/routes.js'

const links = [
  { label: 'Tableau de bord', to: ROUTES.client, end: true },
  { label: 'Mes accès', to: ROUTES.clientAccess },
  { label: 'Mes paiements', to: ROUTES.clientPayments },
  { label: 'Mon profil', to: ROUTES.clientProfile },
  { label: 'Paramètres', to: ROUTES.clientSettings },
]

function ClientPage({ title, children }) {
  return <section className="mx-auto max-w-5xl px-4 py-10"><nav aria-label="Espace client" className="flex flex-wrap gap-2">{links.map(({ label, ...link }) => <NavLink key={link.to} {...link} className={({ isActive }) => `rounded-full px-4 py-2 text-xs font-bold ${isActive ? 'bg-blue-600 text-white' : 'bg-white text-slate-700 ring-1 ring-slate-200'}`}>{label}</NavLink>)}</nav><h1 className="mt-8 text-3xl font-bold">{title}</h1><div className="mt-6">{children}</div></section>
}
export default ClientPage
