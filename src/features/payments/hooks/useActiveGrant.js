import { useEffect, useState } from 'react'

function useActiveGrant(grant) {
  const [expiredReference, setExpiredReference] = useState(null)
  const reference = grant?.reference
  const expiresAt = grant?.expiresAt

  useEffect(() => {
    if (!reference) return undefined
    const checkExpiry = () => {
      if (expiresAt <= Date.now()) setExpiredReference(reference)
    }
    const timer = window.setInterval(checkExpiry, 1000)
    // Background tabs can delay timers, so check again when the tab becomes visible.
    document.addEventListener('visibilitychange', checkExpiry)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', checkExpiry)
    }
  }, [reference, expiresAt])

  return grant && reference !== expiredReference ? grant : null
}

export default useActiveGrant
