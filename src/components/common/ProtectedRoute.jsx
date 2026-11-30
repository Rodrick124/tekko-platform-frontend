import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { ROUTES } from '../../constants/routes.js'
import useAuth from '../../hooks/useAuth.js'
import AsyncState from './AsyncState.jsx'

function ProtectedRoute({ allowedRole }) {
  const { isAuthenticated, restore, restoreError, status, user } = useAuth()
  const location = useLocation()

  // Wait for the session, or reloading a private page would send the user to the login page.
  if (status !== 'ready') return <div className="mx-auto max-w-xl px-4 py-16"><AsyncState loading={status === 'loading'} error={restoreError} onRetry={restore} /></div>
  if (!isAuthenticated) {
    const login = allowedRole === 'admin' ? ROUTES.adminLogin : ROUTES.login
    return <Navigate to={login} replace state={{ from: location }} />
  }
  if (allowedRole && user.role !== allowedRole) return <Navigate to={ROUTES.forbidden} replace />
  // The key clears all private page data if the account changes.
  return <Outlet key={user.id} />
}
export default ProtectedRoute
