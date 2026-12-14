import { useState } from 'react'
import FormError from '../../auth/components/FormError.jsx'
import useSubmit from '../hooks/useSubmit.js'
import AdminButton from './AdminButton.jsx'
import AdminField from './AdminField.jsx'

const FIELDS = ['explanation', 'evidence']
const MIN_LENGTH = 10

function ResolveFailedForm({ onSubmit }) {
  const [values, setValues] = useState({ explanation: '', evidence: '' })
  const [confirmed, setConfirmed] = useState(false)
  const { errors, submitting, submit } = useSubmit(FIELDS)
  const field = (name) => ({ maxLength: 1000, value: values[name], error: errors[name], onChange: (event) => setValues((current) => ({ ...current, [name]: event.target.value })) })

  const handleSubmit = (event) => {
    event.preventDefault()
    const proof = { explanation: values.explanation.trim(), evidence: values.evidence.trim() }
    const invalid = {}
    for (const name of FIELDS) if (proof[name].length < MIN_LENGTH) invalid[name] = `Saisissez au moins ${MIN_LENGTH} caractères.`
    if (!confirmed) invalid.form = 'Confirmez que vous avez la preuve de l’opérateur.'
    submit(() => onSubmit(proof), invalid)
  }
  return <form onSubmit={handleSubmit} noValidate className="space-y-4">
    <p className="rounded-xl bg-rose-50 p-4 text-sm leading-6 text-rose-900"><strong className="block">Le client pourra payer à nouveau.</strong>S’il a déjà été débité, il risque de payer deux fois. « Introuvable chez l’opérateur » n’est pas une preuve suffisante.</p>
    <AdminField as="textarea" rows={3} label="Explication" hint="Pourquoi les vérifications automatiques n’ont pas suffi." {...field('explanation')}/>
    <AdminField as="textarea" rows={3} label="Preuve de l’opérateur" hint="Par exemple : référence et date de sa réponse écrite. N’indiquez aucun numéro de téléphone." {...field('evidence')}/>
    <label className="flex items-start gap-3 text-sm font-semibold"><input type="checkbox" checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} className="size-5 shrink-0"/>L’opérateur confirme par écrit que le client n’a pas été débité et ne le sera pas.</label>
    <FormError>{errors.form}</FormError>
    <AdminButton type="submit" variant="danger" disabled={submitting}>{submitting ? 'Envoi…' : 'Clôturer comme échoué'}</AdminButton>
  </form>
}
export default ResolveFailedForm
