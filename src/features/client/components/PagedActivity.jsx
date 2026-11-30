import { useState } from 'react'
import AsyncState from '../../../components/common/AsyncState.jsx'
import Pagination from '../../../components/ui/Pagination.jsx'
import useApi from '../../../hooks/useApi.js'

/** `load` gets the page settings, and `children` shows the returned items. */
function PagedActivity({ load, children }) {
  const [page, setPage] = useState(1)
  const { data, meta, error, loading, reload } = useApi(String(page), (signal) => load({ page }, signal))
  return <AsyncState loading={loading} error={error} onRetry={reload}>{data && <>{children(data)}{meta.totalPages > 1 && <div className="mt-8"><Pagination page={page} totalPages={meta.totalPages} onChange={setPage}/></div>}</>}</AsyncState>
}
export default PagedActivity
