import api from './api.js'
import { setSession } from './session.js'

export default {
  updateProfile: (changes) => api.patch('/users/me', changes),
  getDashboard: (signal) => api.get('/users/me/dashboard', { signal }),
  getUnlocks: (params, signal) => api.get('/users/me/unlocks', { params, signal }),
  getPayments: (params, signal) => api.get('/users/me/payments', { params, signal }),

  /** The API ends every session, so the user must log in again. */
  async changePassword(passwords) {
    await api.post('/users/me/change-password', passwords)
    setSession(null)
  },
}
