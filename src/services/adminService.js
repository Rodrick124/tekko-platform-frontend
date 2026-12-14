import api from './api.js'

const providerPath = (id) => `/admin/providers/${encodeURIComponent(id)}`
const categoryPath = (id) => `/admin/categories/${encodeURIComponent(id)}`
const transactionPath = (reference) => `/admin/transactions/${encodeURIComponent(reference)}`
// Status 202 means that the check has to wait. Responses do not include the status by default.
const markScheduled = (data, _headers, status) => (status === 202 ? { ...data, isScheduled: true } : data)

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

  listCategories: (params, signal) => api.get('/admin/categories', { params, signal }),
  createCategory: (category) => api.post('/admin/categories', category),
  updateCategory: (id, changes) => api.patch(categoryPath(id), changes),
  deleteCategory: (id) => api.delete(categoryPath(id)),

  listTransactions: (params, signal) => api.get('/admin/transactions', { params, signal }),
  getTransaction: (reference, signal) => api.get(transactionPath(reference), { signal }),
  /** Asks the operator for the result. Returns { data, isScheduled }. */
  verifyTransaction: (reference) => api.post(`${transactionPath(reference)}/verify`, undefined, { transformResponse: [].concat(api.defaults.transformResponse, markScheduled) }),
  /** Only with the operator's proof that the client was not charged: the client can then pay again. */
  resolveFailed: (reference, proof) => api.post(`${transactionPath(reference)}/resolve-failed`, proof),
  reviewTransaction: (reference, review) => api.patch(`${transactionPath(reference)}/review`, review),

  listUnlocks: (params, signal) => api.get('/admin/unlocks', { params, signal }),
  reviewUnlock: (id, review) => api.patch(`/admin/unlocks/${encodeURIComponent(id)}/review`, review),

  listAuditLogs: (params, signal) => api.get('/admin/audit-logs', { params, signal }),
}
