import { useEffect } from 'react'
import useApi from '../../../hooks/useApi.js'
import paymentService from '../../../services/paymentService.js'
import useActiveGrant from './useActiveGrant.js'

function toGrant(access) {
  if (!access?.active) return null
  return { ...access, grantedAt: Date.parse(access.grantedAt), expiresAt: Date.parse(access.expiresAt) }
}

/** Keeps the contact in memory only. It is cleared while access is being checked again. */
function useAccess(providerId) {
  const { data, error, loading, reload } = useApi(providerId, (signal) =>
    paymentService.getAccess(providerId, signal),
  )
  const grant = useActiveGrant(toGrant(data))
  const expiresAt = grant?.expiresAt

  // The provider may have been suspended while the user was away.
  useEffect(() => {
    const check = () => {
      if (document.visibilityState === 'visible') reload()
    }
    document.addEventListener('visibilitychange', check)
    window.addEventListener('focus', check)
    return () => {
      document.removeEventListener('visibilitychange', check)
      window.removeEventListener('focus', check)
    }
  }, [reload])

  // useActiveGrant hides the contact on time. This also removes it from memory. The minimum
  // delay avoids constant requests if the device's clock is wrong.
  useEffect(() => {
    if (!expiresAt) return undefined
    const timer = window.setTimeout(reload, Math.max(30_000, expiresAt - Date.now()))
    return () => window.clearTimeout(timer)
  }, [expiresAt, reload])

  return { grant, reason: data?.active ? 'expired' : data?.reason, error, loading, reload }
}

export default useAccess
