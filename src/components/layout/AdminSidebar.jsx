import { ChartColumn, CreditCard, ExternalLink, LayoutDashboard, LockKeyholeOpen, LogOut, Menu, ScrollText, Tags, UsersRound, X } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { ROUTES } from '../../constants/routes.js'
import useAuth from '../../hooks/useAuth.js'
import LogoutButton from './LogoutButton.jsx'

const links = [
  { label: 'Tableau de bord', to: ROUTES.admin, icon: LayoutDashboard, end: true },
  { label: 'Prestataires', to: ROUTES.adminProviders, icon: UsersRound },
  { label: 'Catégories', to: ROUTES.adminCategories, icon: Tags },
  { label: 'Transactions', to: ROUTES.adminTransactions, icon: CreditCard },
  { label: 'Déblocages', to: ROUTES.adminUnlocks, icon: LockKeyholeOpen },
  { label: 'Analytique', to: ROUTES.adminAnalytics, icon: ChartColumn },
  { label: 'Journaux d’audit', to: ROUTES.adminAuditLogs, icon: ScrollText },
]
const itemClass = 'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold'

function AdminSidebar() {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  return <aside className="bg-slate-900 p-4 text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col lg:overflow-y-auto">
    <div className="flex items-center justify-between px-3 lg:py-3">
      <Link to={ROUTES.admin} onClick={close} className="text-lg font-extrabold">Tekko <span className="font-semibold text-slate-400">Admin</span></Link>
      <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-controls="admin-navigation" aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'} className="grid size-11 place-items-center rounded-lg hover:bg-slate-800 lg:hidden">{open ? <X/> : <Menu/>}</button>
    </div>
    <div id="admin-navigation" className={`${open ? 'flex' : 'hidden'} mt-4 flex-1 flex-col gap-6 lg:flex`}>
      <nav aria-label="Administration" className="grid gap-1">{links.map(({ label, icon: Icon, ...link }) => <NavLink key={link.to} {...link} onClick={close} className={({ isActive }) => `${itemClass} ${isActive ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}><Icon size={18} aria-hidden="true"/>{label}</NavLink>)}</nav>
      <div className="mt-auto grid gap-1 border-t border-slate-700 pt-4">
        <p className="truncate px-3 pb-2 text-xs text-slate-400">{user.fullName}</p>
        <Link to={ROUTES.home} className={`${itemClass} text-slate-300 hover:bg-slate-800 hover:text-white`}><ExternalLink size={18} aria-hidden="true"/>Voir le site</Link>
        <LogoutButton className={`${itemClass} text-slate-300 hover:bg-slate-800 hover:text-white`}><LogOut size={18} aria-hidden="true"/>Déconnexion</LogoutButton>
      </div>
    </div>
  </aside>
}
export default AdminSidebar
