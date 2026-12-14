import { useState } from 'react'
import { toFormErrors } from '../../../utils/formErrors.js'

/** Runs a form's request once at a time, and matches API errors to `fields`. */
function useSubmit(fields) {
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  /** Does not send anything if `invalid` contains errors. */
  const submit = async (send, invalid = {}) => {
    if (submitting) return
    setErrors(invalid)
    if (Object.keys(invalid).length) return
    setSubmitting(true)
    try {
      await send()
    } catch (error) {
      setErrors(toFormErrors(error, fields))
    } finally {
      setSubmitting(false)
    }
  }
  return { errors, submitting, submit }
}
export default useSubmit
