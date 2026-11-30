export const PHONE_MESSAGE = 'Saisissez neuf chiffres commençant par 6.'

/** Follows the API's rules: a 237 prefix is allowed, but letters are not. */
export function isValidPhone(value) {
  const text = value.trim()
  if (!/^\+?[\d\s().\-/]+$/.test(text)) return false
  const digits = text.replace(/\D/g, '')
  return (text.startsWith('+') ? /^2376\d{8}$/ : /^(?:(?:00)?237)?6\d{8}$/).test(digits)
}
