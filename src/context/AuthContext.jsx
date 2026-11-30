import { useCallback, useEffect, useMemo, useState } from 'react'
import AuthContext from './authContext.js'
import authService from '../services/authService.js'
import { onSessionChange } from '../services/session.js'

function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [status, setStatus] = useState('loading') // loading, ready or error
  const [restoreError, setRestoreError] = useState(null)

  // Listen first, so a quick response is not missed.
  useEffect(() => onSessionChange((nextUser) => {
    setUser(nextUser)
    setStatus('ready')
  }), [])

  const loadSession = useCallback(() => authService.restore().then(
    () => setStatus('ready'),
    (error) => {
      // 401 means that the visitor is not logged in. Other errors can be retried.
      setRestoreError(error)
      setStatus((current) => (error.status === 401 || current === 'ready' ? 'ready' : 'error'))
    },
  ), [])

  useEffect(() => { loadSession() }, [loadSession])

  const restore = useCallback(() => {
    setStatus('loading')
    return loadSession()
  }, [loadSession])

  const value = useMemo(() => ({
    user,
    status,
    restoreError,
    isAuthenticated: Boolean(user),
    restore,
    setUser,
    login: authService.login,
    adminLogin: authService.adminLogin,
    register: authService.register,
    logout: authService.logout,
  }), [restore, restoreError, status, user])
  return <AuthContext value={value}>{children}</AuthContext>
}
export default AuthProvider
