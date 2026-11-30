import axios from 'axios'
import { getAccessToken, getSessionVersion, getUserId, setSession } from './session.js'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
  timeout: 35_000, // Longer than the API's 30-second limit.
})

const NO_REFRESH = ['/auth/login', '/admin/auth/login', '/auth/register', '/auth/refresh', '/auth/logout']
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
let refreshing = null

async function requestRefresh() {
  try {
    return (await api.post('/auth/refresh')).data
  } catch (error) {
    if (error.code !== 'REFRESH_RACE') throw error
    // Another tab has just refreshed. Its newer cookie should now be available.
    await wait(300)
    return (await api.post('/auth/refresh')).data
  }
}

/** All callers share one refresh, so a token is never used twice by this tab. */
export function refreshSession() {
  refreshing ??= (async () => {
    const version = getSessionVersion()
    try {
      const session = await requestRefresh()
      // The user may have logged in or out while the refresh was running.
      if (version !== getSessionVersion()) return null
      setSession(session)
      return session
    } catch (error) {
      // Do not log the user out just because of a network or server problem.
      if (error.status === 401 && version === getSessionVersion()) setSession(null)
      throw error
    }
  })().finally(() => {
    refreshing = null
  })
  return refreshing
}

/** Wait for this before changing the cookie, or a late refresh could replace the new one. */
export async function waitForRefresh() {
  try {
    await refreshing
  } catch {
    // Whoever started the refresh handles its errors.
  }
}

function toApiError(error) {
  if (error.isApiError) return error
  const details = error.response?.data?.error
  const result = new Error(details?.message ?? 'Connexion au serveur impossible. Veuillez réessayer.')
  return Object.assign(result, {
    isApiError: true,
    code: details?.code ?? 'NETWORK_ERROR',
    status: error.response?.status ?? 0,
    details: details?.details ?? [],
    requestId: details?.requestId,
  })
}

api.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
    config.usedToken = token
    config.usedUserId = getUserId()
  }
  return config
})

api.interceptors.response.use(
  // Returns { data, meta }, or {} for an empty response.
  (response) => response.data || {},
  async (error) => {
    const { config, response } = error
    const canRefresh =
      response?.status === 401 &&
      config?.usedToken &&
      !config.retried &&
      !NO_REFRESH.includes(config.url)
    if (!canRefresh) throw toApiError(error)

    config.retried = true
    // Another request may have already refreshed the token.
    if (getAccessToken() === config.usedToken) await refreshSession()
    // Never repeat a request after a logout or under another account.
    if (!getAccessToken() || getUserId() !== config.usedUserId) throw toApiError(error)
    return api(config)
  },
)

export default api
