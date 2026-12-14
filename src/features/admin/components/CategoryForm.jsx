import { useState } from 'react'
import FormError from '../../auth/components/FormError.jsx'
import useSubmit from '../hooks/useSubmit.js'
import AdminButton from './AdminButton.jsx'
import AdminField from './AdminField.jsx'

const MAX_ORDER = 1_000_000
const toId = (name) => name.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^[^a-z]+/, '').slice(0, 60).replace(/-$/, '')

/** Without a `category`, this also asks for an ID. `onSubmit` receives only what must be sent. */
function CategoryForm({ category, onSubmit }) {
  const [values, setValues] = useState({ id: '', name: category?.name ?? '', description: category?.description ?? '', displayOrder: String(category?.displayOrder ?? 0), isActive: category?.isActive ?? true })
  // Until the admin edits the ID, it follows the name.
  const [idEdited, setIdEdited] = useState(false)
  const { errors, submitting, submit } = useSubmit(['id', 'name', 'description', 'displayOrder'])
  const id = idEdited ? values.id : toId(values.name)
  const update = (name, value) => setValues((current) => ({ ...current, [name]: value }))
  const field = (name) => ({ value: values[name], error: errors[name], onChange: (event) => update(name, event.target.value) })

  const handleSubmit = (event) => {
    event.preventDefault()
    const next = { name: values.name.trim(), description: values.description.trim(), displayOrder: Number(values.displayOrder), isActive: values.isActive }
    const invalid = {}
    for (const name of ['name', 'description']) if (!next[name]) invalid[name] = 'Renseignez ce champ.'
    if (!/^\d+$/.test(values.displayOrder) || next.displayOrder > MAX_ORDER) invalid.displayOrder = 'Saisissez un nombre entier, un million au maximum.'
    if (!category && !/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(id)) invalid.id = 'Commencez par une lettre, puis utilisez des minuscules sans accent, des chiffres et des tirets.'
    const changes = category ? Object.fromEntries(Object.entries(next).filter(([name, value]) => value !== category[name])) : { id, ...next }
    submit(() => onSubmit(changes), invalid)
  }

  return <form onSubmit={handleSubmit} noValidate className="space-y-4">
    <AdminField label="Nom" maxLength={100} {...field('name')}/>
    {!category && <AdminField label="Identifiant" hint="Il ne pourra plus être modifié." maxLength={60} value={id} error={errors.id} onChange={(event) => { setIdEdited(true); update('id', event.target.value) }}/>}
    <AdminField as="textarea" rows={3} label="Description" maxLength={300} {...field('description')}/>
    <AdminField label="Ordre d’affichage" hint="Les plus petits nombres s’affichent en premier." type="number" min="0" step="1" {...field('displayOrder')}/>
    <label className="flex items-start gap-3 text-sm"><input type="checkbox" checked={values.isActive} onChange={(event) => update('isActive', event.target.checked)} className="size-5 shrink-0"/><span><strong className="block">Catégorie active</strong><span className="text-slate-600">Une catégorie inactive n’est plus proposée sur le site.</span></span></label>
    <FormError>{errors.form}</FormError>
    <AdminButton type="submit" variant="primary" disabled={submitting}>{submitting ? 'Envoi…' : category ? 'Enregistrer' : 'Créer la catégorie'}</AdminButton>
  </form>
}
export default CategoryForm
