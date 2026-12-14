import api from './api.js'

const providerPath = (id) => `/admin/providers/${encodeURIComponent(id)}`

export default {
  getDashboard: (signal) => api.get('/admin/dashboard', { signal }),
  /** `from` and `to` are YYYY-MM-DD days in Cameroon, both included. */
  getAnalytics: (params, signal) => api.get('/admin/analytics', { params, signal }),
  // Includes inactive categories. 50 is the API's maximum.
  getCategories: (signal) => api.get('/admin/categories', { params: { limit: 50 }, signal }),

  listProviders: (params, signal) => api.get('/admin/providers', { params, signal }),
  getProvider: (id, signal) => api.get(providerPath(id), { signal }),
  createProvider: (provider) => api.post('/admin/providers', provider),
  updateProvider: (id, changes) => api.patch(providerPath(id), changes),
  changeProviderStatus: (id, status) => api.patch(`${providerPath(id)}/status`, { status }),
  updateVerification: (id, checks) => api.patch(`${providerPath(id)}/verification`, checks),

  /** Every call is recorded in the audit log, so only call this when the admin asks to see it. */
  viewProviderContact: (id) => api.get(`${providerPath(id)}/contact`),
  saveProviderContact: (id, contact) => api.put(`${providerPath(id)}/contact`, contact),
}
