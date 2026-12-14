import { useState } from 'react'
import toast from 'react-hot-toast'
import adminService from '../../../services/adminService.js'
import formatDate from '../../../utils/formatDate.js'
import { toFormErrors } from '../../../utils/formErrors.js'
import FormError from '../../auth/components/FormError.jsx'
import { CHECK_STATUSES, CHECKS } from '../providerOptions.js'
import AdminField from './AdminField.jsx'

const toValues = (verification) => Object.fromEntries(
  CHECKS.map(({ name }) => [name, { status: verification[name].status, note: verification[name].note }]),
)

/** The parent must reset this form with a key when the saved verification changes. */
function ProviderVerificationForm({ provider, onChange }) {
  const saved = toValues(provider.verification)
  const [values, setValues] = useState(saved)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const update = (name, change) => setValues((current) => ({ ...current, [name]: { ...current[name], ...change } }))

  // Send only the changed checks, because the API updates the date of each one it receives.
  const changed = CHECKS.filter(({ name }) => values[name].status !== saved[name].status || values[name].note.trim() !== saved[name].note)
  const willSuspend = provider.status === 'published' && changed.some(({ name, required }) => required && values[name].status !== 'passed')

  const submit = async (event) => {
    event.preventDefault()
    if (submitting || !changed.length) return
    if (willSuspend && !window.confirm('Un contrôle obligatoire ne sera plus validé. Le prestataire sera suspendu immédiatement et son contact masqué. Continuer ?')) return
    setSubmitting(true)
    setErrors({})
    try {
      const { data } = await adminService.updateVerification(provider.id, Object.fromEntries(changed.map(({ name }) => [name, values[name]])))
      toast.success(provider.status === 'published' && data.status === 'suspended' ? 'Vérification enregistrée. Le prestataire est suspendu.' : 'Vérification enregistrée.')
      onChange(data)
    } catch (error) {
      const names = Object.fromEntries(CHECKS.flatMap(({ name }) => [[`${name}.note`, name], [`${name}.status`, name]]))
      setErrors(toFormErrors(error, CHECKS.map(({ name }) => name), { names }))
    } finally {
      setSubmitting(false)
    }
  }

  return <form onSubmit={submit} className="space-y-5">
    {CHECKS.map(({ name, label, required }) => {
      const { checkedAt } = provider.verification[name]
      return <fieldset key={name} className="grid gap-3 border-b border-slate-100 pb-5 sm:grid-cols-[12rem_1fr]"><legend className="mb-2 text-sm font-bold">{label} <span className="font-normal text-slate-500">{required ? '(obligatoire)' : '(suivi continu)'}</span></legend><AdminField as="select" label="Résultat" hint={checkedAt ? `Contrôlé le ${formatDate(checkedAt)}` : 'Pas encore contrôlé'} value={values[name].status} onChange={(event) => update(name, { status: event.target.value })}>{Object.entries(CHECK_STATUSES).map(([value, text]) => <option key={value} value={value}>{text}</option>)}</AdminField><AdminField as="textarea" rows={2} label="Note interne" maxLength={1000} error={errors[name]} value={values[name].note} onChange={(event) => update(name, { note: event.target.value })}/></fieldset>
    })}
    <FormError>{errors.form}</FormError>
    <button type="submit" disabled={submitting || !changed.length} className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50">{submitting ? 'Envoi…' : 'Enregistrer la vérification'}</button>
  </form>
}
export default ProviderVerificationForm
