import ErrorMessage from './ErrorMessage.jsx'
import LoadingState from './LoadingState.jsx'

/** Shows a spinner, or an error with a retry button, until the data is ready. */
function AsyncState({ loading, error, onRetry, children }) {
  if (loading) return <LoadingState />
  if (!error) return children
  return <div className="space-y-3"><ErrorMessage message={error.message} /><button type="button" onClick={onRetry} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-bold hover:bg-slate-50">Réessayer</button></div>
}
export default AsyncState
