import api from './api.js'

// Starting payments is off for now, so this only reads existing payments and access.
export default {
  getStatus: (reference, signal) =>
    api.get(`/payments/${encodeURIComponent(reference)}`, { signal }),
  getAccess: (providerId, signal) =>
    api.get(`/access/${encodeURIComponent(providerId)}`, { signal }),
}
