import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ROUTES } from '../../../constants/routes.js'
import authService from '../../../services/authService.js'
import { setSession } from '../../../services/session.js'
import { checkNewPassword } from '../../../utils/password.js'
import AccountCard from '../components/AccountCard.jsx'
import AccountForm from '../components/AccountForm.jsx'

const fields = [
  { name: 'password', label: 'Nouveau mot de passe', type: 'password', autoComplete: 'new-password' },
  { name: 'confirmation', label: 'Confirmer le mot de passe', type: 'password', autoComplete: 'new-password' },
]

function ResetPasswordPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [token] = useState(() => searchParams.get('token'))
  const [done, setDone] = useState(false)

  // Keep the token out of the address bar and browser history.
  useEffect(() => {
    if (searchParams.has('token')) navigate(ROUTES.resetPassword, { replace: true })
  }, [navigate, searchParams])

  const submit = async ({ password }) => {
    await authService.resetPassword(token, password)
    // The reset ended every session for that account. If another account is logged in here, its
    // refresh cookie still works.
    setSession(null)
    setDone(true)
  }
  return <AccountCard title="Réinitialiser le mot de passe">{done ? <><p role="status" className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">Votre mot de passe a été modifié.</p><Link to={ROUTES.login} className="mt-6 inline-block text-sm font-bold text-blue-700">Se connecter</Link></> : <>{token ? <AccountForm id="reset-password" fields={fields} submitLabel="Modifier le mot de passe" onSubmit={submit} validate={({ password, confirmation }) => checkNewPassword(password, confirmation)}/> : <p className="text-sm text-slate-600">Ce lien est incomplet ou a déjà été ouvert.</p>}<Link to={ROUTES.forgotPassword} className="mt-6 inline-block text-sm font-bold text-blue-700">Demander un nouveau lien</Link></>}</AccountCard>
}
export default ResetPasswordPage
