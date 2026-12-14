import { useEffect } from 'react'
import AsyncState from '../../../components/common/AsyncState.jsx'
import EmptyState from '../../../components/common/EmptyState.jsx'
import Pagination from '../../../components/ui/Pagination.jsx'

/** Shows one page of a useApi `result`. `children` receives its items when there are any. */
function AdminList({ result, page, onPageChange, empty, children }) {
  const { data, meta, loading, error, reload } = result
  const totalPages = meta?.totalPages ?? 0

  // If the requested page no longer exists, go to the last one.
  useEffect(() => {
    if (totalPages && page > totalPages) onPageChange(totalPages)
  })

  return <>
    <AsyncState loading={loading} error={error} onRetry={reload}>{data && (data.length ? children(data) : <EmptyState message={empty}/>)}</AsyncState>
    {totalPages > 1 && <Pagination page={Math.min(page, totalPages)} totalPages={totalPages} onChange={onPageChange}/>}
  </>
}
export default AdminList
