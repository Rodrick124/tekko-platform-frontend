import { useState } from 'react'
import AsyncState from '../../../components/common/AsyncState.jsx'
import useApi from '../../../hooks/useApi.js'
import adminService from '../../../services/adminService.js'
import { toFormErrors } from '../../../utils/formErrors.js'
import { isValidPhone, PHONE_MESSAGE } from '../../../utils/phone.js'
import FormError from '../../auth/components/FormError.jsx'
import AdminField from './AdminField.jsx'

const REQUIRED = ['name', 'categoryId', 'city', 'district', 'description']
const CONTACT_NAMES = { 'contact.whatsappPhone': 'whatsappPhone', 'contact.callPhone': 'callPhone' }

const toValues = (provider) => ({
  name: provider?.name ?? '',
  categoryId: provider?.categoryId ?? '',
  city: provider?.city ?? '',
  district: provider?.district ?? '',
  description: provider?.description ?? '',
  services: provider?.services.join('\n') ?? '',
  rating: provider?.rating ?? '',
  jobs: provider?.jobs ?? 0,
  eta: provider?.eta ?? '',
  available: provider?.available ?? false,
  displayOrder: provider?.displayOrder ?? 0,
  whatsappPhone: '',
  callPhone: '',
})

const toProvider = (values) => ({
  name: values.name.trim(),
  categoryId: values.categoryId,
  city: values.city.trim(),
  district: values.district.trim(),
  description: values.description.trim(),
  services: values.services.split('\n').map((service) => service.trim()).filter(Boolean),
  rating: values.rating === '' ? null : Number(values.rating),
  jobs: Number(values.jobs),
  eta: values.eta.trim(),
  available: values.available,
  displayOrder: Number(values.displayOrder),
})

/** Only the fields that differ, so that saving never undoes another admin's changes. */
const getChanges = (previous, next) => Object.fromEntries(
  Object.entries(next).filter(([key, value]) => JSON.stringify(value) !== JSON.stringify(previous[key])),
)

function validate(values, isNew) {
  const errors = {}
  for (const name of REQUIRED) if (!values[name].trim()) errors[name] = 'Renseignez ce champ.'
  if (values.rating !== '' && !(Number(values.rating) >= 0 && Number(values.rating) <= 5)) errors.rating = 'Saisissez une note entre 0 et 5.'
  for (const name of ['jobs', 'displayOrder']) if (!/^\d+$/.test(String(values[name]))) errors[name] = 'Saisissez un nombre entier.'
  if (isNew) {
    if (!isValidPhone(values.whatsappPhone)) errors.whatsappPhone = PHONE_MESSAGE
    if (values.callPhone.trim() && !isValidPhone(values.callPhone)) errors.callPhone = PHONE_MESSAGE
  }
  return errors
}

/**
 * Without a `provider`, this also asks for the first contact. `onSubmit` receives the new
 * provider, or only the changed fields.
 */
function ProviderDetailsForm({ provider, onSubmit }) {
  const isNew = !provider
  const [values, setValues] = useState(() => toValues(provider))
  // The values last loaded or saved here, even if `provider` has since been updated elsewhere.
  const [saved, setSaved] = useState(() => toProvider(values))
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const categories = useApi('admin-categories', adminService.getCategories)

  const field = (name) => ({
    value: values[name],
    error: errors[name],
    onChange: (event) => setValues((current) => ({ ...current, [name]: event.target.value })),
  })

  const submit = async (event) => {
    event.preventDefault()
    if (submitting) return
    const next = validate(values, isNew)
    setErrors(next)
    if (Object.keys(next).length) return
    const details = toProvider(values)
    const contact = { whatsappPhone: values.whatsappPhone, callPhone: values.callPhone.trim() || null }
    setSubmitting(true)
    try {
      await onSubmit(isNew ? { ...details, contact } : getChanges(saved, details))
      setSaved(details)
    } catch (error) {
      // The API reports each service separately, such as "services.2".
      const services = (error.details ?? []).filter((item) => item.field.startsWith('services.')).map((item) => [item.field, 'services'])
      setErrors(toFormErrors(error, Object.keys(values), { names: { ...CONTACT_NAMES, ...Object.fromEntries(services) } }))
    } finally {
      setSubmitting(false)
    }
  }

  return <AsyncState loading={categories.loading} error={categories.error} onRetry={categories.reload}>
    <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
      <AdminField label="Nom" maxLength={100} {...field('name')}/>
      <AdminField as="select" label="Catégorie" {...field('categoryId')}><option value="" disabled>Choisir…</option>{categories.data?.map(({ id, name, isActive }) => <option key={id} value={id}>{name}{isActive ? '' : ' (inactive)'}</option>)}</AdminField>
      <AdminField label="Ville" maxLength={80} {...field('city')}/>
      <AdminField label="Quartier" maxLength={80} {...field('district')}/>
      <AdminField as="textarea" rows={4} label="Description publique" hint="N’indiquez aucun numéro de téléphone." maxLength={1000} className="sm:col-span-2" {...field('description')}/>
      <AdminField as="textarea" rows={4} label="Services" hint="Un service par ligne, 20 au maximum." className="sm:col-span-2" {...field('services')}/>
      <AdminField label="Note sur 5" hint="Laissez vide s’il n’y a pas encore d’évaluation." type="number" min="0" max="5" step="0.1" {...field('rating')}/>
      <AdminField label="Interventions réalisées" type="number" min="0" step="1" {...field('jobs')}/>
      <AdminField label="Délai affiché" hint="Par exemple : 25–40 min ou Libre à 15h30." maxLength={60} {...field('eta')}/>
      <AdminField label="Ordre d’affichage" hint="Les plus petits nombres s’affichent en premier." type="number" min="0" step="1" {...field('displayOrder')}/>
      <label className="flex items-center gap-3 text-sm font-semibold sm:col-span-2"><input type="checkbox" checked={values.available} onChange={(event) => setValues((current) => ({ ...current, available: event.target.checked }))} className="size-5"/>Disponible maintenant</label>
      {isNew && <fieldset className="grid gap-4 rounded-xl bg-slate-50 p-4 sm:col-span-2 sm:grid-cols-2"><legend className="sr-only">Contact privé</legend><p className="text-sm text-slate-600 sm:col-span-2"><strong className="text-slate-900">Contact privé.</strong> Visible uniquement par les clients qui ont payé l’accès.</p><AdminField label="Numéro WhatsApp" type="tel" {...field('whatsappPhone')}/><AdminField label="Numéro d’appel (facultatif)" type="tel" {...field('callPhone')}/></fieldset>}
      <div className="sm:col-span-2"><FormError>{errors.form}</FormError><button type="submit" disabled={submitting} className="mt-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60">{submitting ? 'Envoi…' : isNew ? 'Créer le brouillon' : 'Enregistrer les informations'}</button></div>
    </form>
  </AsyncState>
}
export default ProviderDetailsForm
