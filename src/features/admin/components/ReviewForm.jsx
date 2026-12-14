import { useState } from 'react'
import FormError from '../../auth/components/FormError.jsx'
import useSubmit from '../hooks/useSubmit.js'
import AdminButton from './AdminButton.jsx'
import AdminField from './AdminField.jsx'

/** Adds a note, and can close the review if it is still open. */
function ReviewForm({ needsReview, onSubmit }) {
  const [note, setNote] = useState('')
  const [resolved, setResolved] = useState(false)
  const { errors, submitting, submit } = useSubmit(['note'])

  const handleSubmit = (event) => {
    event.preventDefault()
    submit(() => onSubmit({ note: note.trim(), resolved }), note.trim() ? {} : { note: 'Renseignez ce champ.' })
  }
  return <form onSubmit={handleSubmit} noValidate className="space-y-4">
    <AdminField as="textarea" rows={4} label="Nouvelle note" hint="Elle ne pourra plus être modifiée. N’indiquez aucun numéro de téléphone." maxLength={1000} value={note} error={errors.note} onChange={(event) => setNote(event.target.value)}/>
    {needsReview && <label className="flex items-center gap-3 text-sm font-semibold"><input type="checkbox" checked={resolved} onChange={(event) => setResolved(event.target.checked)} className="size-5"/>Marquer comme traité</label>}
    <FormError>{errors.form}</FormError>
    <AdminButton type="submit" variant="primary" disabled={submitting}>{submitting ? 'Envoi…' : 'Enregistrer la note'}</AdminButton>
  </form>
}
export default ReviewForm
