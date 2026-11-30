/** Checks a new password and its confirmation, using the API's length limits. */
export function checkNewPassword(password, confirmation) {
  const errors = {}
  if (password.length < 8) errors.password = 'Utilisez au moins huit caractères.'
  else if (password.length > 128) errors.password = 'Utilisez au maximum 128 caractères.'
  if (confirmation !== password) errors.confirmation = 'Les mots de passe ne correspondent pas.'
  return errors
}
