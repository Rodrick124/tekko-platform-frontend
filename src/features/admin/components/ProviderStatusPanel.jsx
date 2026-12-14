import { useState } from 'react'
import toast from 'react-hot-toast'
import adminService from '../../../services/adminService.js'
import FormError from '../../auth/components/FormError.jsx'
import { PROVIDER_STATUSES } from '../providerOptions.js'
import AdminPanel from './AdminPanel.jsx'
import ProviderStatusBadge from './ProviderStatusBadge.jsx'

const HIDE_WARNING = 'Le profil disparaîtra du site et son contact sera masqué, même pour les clients qui ont un accès actif.'
const PUBLISH = { status: 'published', label: 'Publier' }
const SUSPEND = { status: 'suspended', label: 'Suspendre', confirm: `Suspendre ce prestataire ? ${HIDE_WARNING}` }
const ARCHIVE = { status: 'archived', label: 'Archiver', confirm: 'Archiver ce prestataire ?' }
// These match the status changes that the API allows.
const ACTIONS = {
  draft: [PUBLISH, ARCHIVE],
  published: [SUSPEND, { ...ARCHIVE, confirm: `Archiver ce prestataire ? ${HIDE_WARNING}` }],
  suspended: [PUBLISH, ARCHIVE],
  archived: [{ status: 'suspended', label: 'Restaurer (suspendu)' }],
}

function ProviderStatusPanel({ provider, onChange }) {
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const actions = ACTIONS[provider.status]
  const needsChecks = !provider.verified && actions.includes(PUBLISH)

  const change = async ({ status, confirm }) => {
    if (confirm && !window.confirm(confirm)) return
    setSubmitting(true)
    setError(null)
    try {
      onChange((await adminService.changeProviderStatus(provider.id, status)).data)
      toast.success(`Nouveau statut : ${PROVIDER_STATUSES[status]}.`)
    } catch (reason) {
      setError(reason)
    } finally {
      setSubmitting(false)
    }
  }

  return <AdminPanel title="Publication"><div className="flex flex-wrap items-center gap-3"><ProviderStatusBadge status={provider.status}/>{actions.map((action) => <button key={action.status} type="button" disabled={submitting || (action === PUBLISH && needsChecks)} onClick={() => change(action)} className={`rounded-lg px-4 py-2 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-50 ${action === PUBLISH ? 'bg-blue-600 text-white hover:bg-blue-700' : 'border border-slate-300 bg-white hover:bg-slate-50'}`}>{action.label}</button>)}</div>{needsChecks && <p className="mt-3 text-sm text-slate-600">Validez l’identité, l’atelier et les compétences avant de publier.</p>}<FormError>{error?.message}</FormError></AdminPanel>
}
export default ProviderStatusPanel
