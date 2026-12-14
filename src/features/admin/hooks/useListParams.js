import { useSearchParams } from 'react-router-dom'

/** Keeps a list's filters and page number in the address, so that they can be linked to. */
function useListParams() {
  const [searchParams, setSearchParams] = useSearchParams()
  const requestedPage = searchParams.get('page') ?? ''

  const setParam = (key, value) => setSearchParams((current) => {
    const next = new URLSearchParams(current)
    if (value) next.set(key, value)
    else next.delete(key)
    // A new filter starts again from the first page.
    if (key !== 'page') next.delete('page')
    return next
  }, { replace: true })

  return {
    page: /^[1-9]\d{0,4}$/.test(requestedPage) ? Number(requestedPage) : 1,
    getText: (key) => searchParams.get(key) ?? '',
    /** Returns '' unless the value is one of the keys of `options`. */
    getOption: (key, options) => (Object.hasOwn(options, searchParams.get(key)) ? searchParams.get(key) : ''),
    setParam,
  }
}
export default useListParams
