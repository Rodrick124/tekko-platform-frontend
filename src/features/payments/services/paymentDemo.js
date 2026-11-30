const SESSION_PREFIX = 'tekko-demo-access:'
export const DEMO_CONTACT = '+237 600 00 00 00'
export const ACCESS_DURATION_MS = 24 * 60 * 60 * 1000

export function createDemoReference() {
  return 'TK-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 7).toUpperCase()
}

const getUserPrefix = (userId) => SESSION_PREFIX + userId + ':'
const getGrantKey = (userId, providerId) => getUserPrefix(userId) + providerId

export function createDemoGrant(userId, providerId) {
  const grantedAt = Date.now()
  const grant = {
    userId,
    providerId,
    reference: createDemoReference(),
    grantedAt,
    expiresAt: grantedAt + ACCESS_DURATION_MS,
    status: 'confirmed-demo',
  }
  sessionStorage.setItem(getGrantKey(userId, providerId), JSON.stringify(grant))
  return grant
}

function parseGrant(raw, userId) {
  try {
    const grant = JSON.parse(raw)
    if (!grant?.providerId || !grant?.reference || grant.userId !== userId || grant.expiresAt <= Date.now()) return null
    return grant
  } catch {
    return null
  }
}

export function getDemoGrant(userId, providerId) {
  const key = getGrantKey(userId, providerId)
  const grant = parseGrant(sessionStorage.getItem(key), userId)
  if (grant?.providerId === providerId) return grant
  sessionStorage.removeItem(key)
  return null
}

export function findDemoGrantByReference(userId, reference) {
  const prefix = getUserPrefix(userId)
  for (let index = 0; index < sessionStorage.length; index += 1) {
    const key = sessionStorage.key(index)
    if (!key?.startsWith(prefix)) continue
    const grant = parseGrant(sessionStorage.getItem(key), userId)
    if (grant?.reference === reference) return grant
  }
  return null
}

export function clearDemoGrant(userId, providerId) {
  sessionStorage.removeItem(getGrantKey(userId, providerId))
}

export function maskPaymentPhone(phone) {
  const digits = String(phone).replace(/\D/g, '')
  return '+237 6•• •• ' + digits.slice(-2).padStart(2, '•')
}
