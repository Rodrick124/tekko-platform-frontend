import { useState } from 'react'
import { toFormErrors } from '../../../utils/formErrors.js'
import FormError from './FormError.jsx'
import PasswordField from './PasswordField.jsx'

/**
 * A simple form. `fields` contains { name, label, type, autoComplete, initial, required }.
 * `onSubmit` can throw an API error, and `validate` returns errors by field name.
 */
function AccountForm({ id, fields, submitLabel, onSubmit, validate = () => ({}) }) {
  const getInitialValues = () => Object.fromEntries(fields.map(({ name, initial = '' }) => [name, initial]))
  const [values, setValues] = useState(getInitialValues)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const submit = async (event) => {
    event.preventDefault()
    if (submitting) return
    const next = {}
    for (const { name, required = true } of fields) if (required && !values[name]) next[name] = 'Renseignez ce champ.'
    Object.assign(next, validate(values))
    setErrors(next)
    if (Object.keys(next).length) return
    setSubmitting(true)
    try {
      await onSubmit(values)
      // Never keep passwords after they have been sent.
      setValues((current) => ({ ...current, ...Object.fromEntries(fields.filter(({ type }) => type === 'password').map(({ name }) => [name, ''])) }))
    } catch (error) {
      setErrors(toFormErrors(error, fields.map(({ name }) => name)))
    } finally {
      setSubmitting(false)
    }
  }
  return <form onSubmit={submit} noValidate className="space-y-4">{fields.map(({ name, label, type = 'text', autoComplete }) => {
    const fieldId = `${id}-${name}`
    const onChange = (event) => setValues((current) => ({ ...current, [name]: event.target.value }))
    if (type === 'password') return <PasswordField key={name} id={fieldId} label={label} value={values[name]} onChange={onChange} error={errors[name]} autoComplete={autoComplete}/>
    return <div key={name}><label htmlFor={fieldId} className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-700">{label}</label><input id={fieldId} type={type} value={values[name]} onChange={onChange} autoComplete={autoComplete} aria-invalid={Boolean(errors[name])} aria-describedby={errors[name] ? `${fieldId}-error` : undefined} className="min-h-12 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"/><FormError id={`${fieldId}-error`}>{errors[name]}</FormError></div>
  })}<FormError id={`${id}-error`}>{errors.form}</FormError><button type="submit" disabled={submitting} className="min-h-12 w-full rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60">{submitting ? 'Envoi…' : submitLabel}</button></form>
}
export default AccountForm
