import { X } from 'lucide-react'
import { useEffect, useId, useRef } from 'react'

/** Render this only while it is open. The native dialog handles focus and the Escape key. */
function AdminDialog({ title, onClose, children }) {
  const ref = useRef(null)
  const id = useId()
  useEffect(() => {
    if (!ref.current.open) ref.current.showModal()
  }, [])
  return <dialog ref={ref} onClose={onClose} aria-labelledby={id} className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-2xl bg-white p-5 text-[#0b1c30] shadow-xl backdrop:bg-slate-900/50 sm:p-6">
    <div className="flex items-start justify-between gap-4"><h2 id={id} className="text-lg font-bold">{title}</h2><button type="button" onClick={() => ref.current.close()} aria-label="Fermer" className="-mr-2 -mt-2 grid size-11 shrink-0 place-items-center rounded-lg hover:bg-slate-100"><X size={20} aria-hidden="true"/></button></div>
    <div className="mt-4">{children}</div>
  </dialog>
}
export default AdminDialog
