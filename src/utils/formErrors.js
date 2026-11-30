/** Matches API errors to form fields. `names` maps API field names to form field names. */
export function toFormErrors(error, fields, { names = {}, fallback = 'form' } = {}) {
  const errors = {}
  for (const { field, message } of error.details ?? []) {
    const name = names[field] ?? field
    errors[fields.includes(name) ? name : 'form'] = message
  }
  return Object.keys(errors).length ? errors : { [fallback]: error.message }
}
