// Kept in memory only. After a reload, the refresh cookie restores the session.
let accessToken = null
let userId = null
let version = 0
const listeners = new Set()

export const getAccessToken = () => accessToken
export const getUserId = () => userId
export const getSessionVersion = () => version

/** Pass null to end the session. Each change makes responses to older refreshes out of date. */
export function setSession(session) {
  accessToken = session?.accessToken ?? null
  userId = session?.user.id ?? null
  version += 1
  listeners.forEach((listener) => listener(session?.user ?? null))
}

export function onSessionChange(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
