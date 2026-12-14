import { useState } from 'react'
import toast from 'react-hot-toast'
import adminService from '../../../services/adminService.js'
import { isValidPhone, PHONE_MESSAGE } from '../../../utils/phone.js'
import AccountForm from '../../auth/components/AccountForm.jsx'
import FormError from '../../auth/components/FormError.jsx'
import AdminPanel from './AdminPanel.jsx'

const fields = [
  { name: 'whatsappPhone', label: 'Nouveau numéro WhatsApp', type: 'tel', autoComplete: 'off' },
  { name: 'callPhone', label: 'Nouveau numéro d’appel (facultatif)', type: 'tel', autoComplete: 'off', required: false },
]
const validate = ({ whatsappPhone, callPhone }) => ({
  ...(isValidPhone(whatsappPhone) ? {} : { whatsappPhone: PHONE_MESSAGE }),
  ...(!callPhone.trim() || isValidPhone(callPhone) ? {} : { callPhone: PHONE_MESSAGE }),
})
const buttonClass = 'rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-bold hover:bg-slate-50 disabled:opacity-60'

/** Never load the contact in advance: every view is audited. It is kept only in this state. */
function ProviderContactPanel({ providerId }) {
  const [contact, setContact] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const [editing, setEditing] = useState(false)

  const view = async () => {
    setLoading(true)
    setError(null)
    try {
      setContact((await adminService.viewProviderContact(providerId)).data)
    } catch (reason) {
      setError(reason)
    } finally {
      setLoading(false)
    }
  }
  const save = async ({ whatsappPhone, callPhone }) => {
    await adminService.saveProviderContact(providerId, { whatsappPhone, callPhone: callPhone.trim() || null })
    setContact(null)
    setError(null)
    setEditing(false)
    toast.success('Le contact a été remplacé.')
  }

  return <AdminPanel title="Contact privé" text="Chaque consultation est enregistrée dans le journal d’audit.">
    {contact && <dl className="mb-4 grid gap-3 rounded-xl bg-slate-50 p-4 text-sm"><div><dt className="text-xs text-slate-500">WhatsApp</dt><dd className="font-bold">{contact.whatsappPhone}</dd></div><div><dt className="text-xs text-slate-500">Appel</dt><dd className="font-bold">{contact.callPhone ?? 'Non renseigné'}</dd></div></dl>}
    <div className="flex flex-wrap gap-3">{contact ? <button type="button" onClick={() => setContact(null)} className={buttonClass}>Masquer</button> : <button type="button" onClick={view} disabled={loading} className={buttonClass}>{loading ? 'Chargement…' : 'Afficher le contact'}</button>}<button type="button" onClick={() => setEditing((value) => !value)} aria-expanded={editing} className={buttonClass}>{editing ? 'Annuler' : 'Remplacer'}</button></div>
    <FormError>{error?.message}</FormError>
    {editing && <div className="mt-5 border-t border-slate-100 pt-5"><p className="mb-4 text-sm text-slate-600">Les deux numéros seront remplacés. Si le numéro d’appel est vide, l’ancien sera supprimé.</p><AccountForm id="provider-contact" fields={fields} submitLabel="Remplacer le contact" onSubmit={save} validate={validate}/></div>}
  </AdminPanel>
}
export default ProviderContactPanel
