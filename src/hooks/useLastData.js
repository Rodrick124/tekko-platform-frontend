import { useState } from 'react'

/** Keeps the last loaded data, so it can stay on screen while new data loads. */
function useLastData(data) {
  const [last, setLast] = useState(data)
  if (data && data !== last) setLast(data)
  return data ?? last
}
export default useLastData
