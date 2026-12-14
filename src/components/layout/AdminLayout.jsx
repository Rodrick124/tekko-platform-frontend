import { Outlet } from 'react-router-dom'
import AdminSidebar from './AdminSidebar.jsx'
function AdminLayout() { return <div className="min-h-screen bg-slate-50 lg:flex"><AdminSidebar /><main className="min-w-0 flex-1"><Outlet /></main></div> }
export default AdminLayout
