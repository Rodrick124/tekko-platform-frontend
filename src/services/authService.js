import api, { refreshSession, waitForRefresh } from './api.js'
import { setSession } from './session.js'

async function open(path, body) {
  await waitForRefresh()
  const { data } = await api.post(path, body)
  setSession(data)
  return data.user
}

export default {
  restore: refreshSession,
  login: (credentials) => open('/auth/login', credentials),
  adminLogin: (credentials) => open('/admin/auth/login', credentials),
  register: (profile) => open('/auth/register', profile),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.post('/auth/reset-password', { token, password }),

  async logout() {
    // End the local session first, so private data disappears immediately.
    setSession(null)
    await waitForRefresh()
    await api.post('/auth/logout')
  },

  async logoutAll() {
    await api.post('/auth/logout-all')
    setSession(null)
  },
}
