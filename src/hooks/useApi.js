import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Loads data when `key` changes, and cancels requests that are no longer needed. The key must
 * include everything that `load` uses. Pass null to load nothing.
 */
function useApi(key, load, { delay = 0 } = {}) {
  const [round, setRound] = useState(0)
  const [result, setResult] = useState({ id: null })
  const latestLoad = useRef(load)
  const id = key === null ? null : `${round}:${key}`

  useEffect(() => {
    latestLoad.current = load
  })

  useEffect(() => {
    if (id === null) return undefined
    const controller = new AbortController()
    const timer = window.setTimeout(async () => {
      let next
      try {
        next = { id, response: await latestLoad.current(controller.signal) }
      } catch (error) {
        next = { id, error }
      }
      if (!controller.signal.aborted) setResult(next)
    }, delay)
    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [id, delay])

  const reload = useCallback(() => {
    setResult({ id: null })
    setRound((value) => value + 1)
  }, [])

  // Never show data that belongs to an earlier key.
  const current = id !== null && result.id === id ? result : null
  return {
    data: current?.response?.data,
    meta: current?.response?.meta,
    error: current?.error,
    loading: id !== null && !current,
    reload,
  }
}

export default useApi
