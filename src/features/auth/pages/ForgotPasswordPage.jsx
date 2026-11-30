import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../../../constants/routes.js'
import authService from '../../../services/authService.js'
import AccountCard from '../components/AccountCard.jsx'
import AccountForm from '../components/AccountForm.jsx'

const fields = [{ name: 'email', label: 'Adresse e-mail', type: 'email', autoComplete: 'email' }]

function ForgotPasswordPage() {
  const [sent, setSent] = useState(false)
  const submit = async ({ email }) => {
    await authService.forgotPassword(email)
    setSent(true)
  }
  return <AccountCard title="Mot de passe oublié" text={sent ? '' : 'Saisissez votre adresse e-mail pour recevoir un lien de réinitialisation.'}>{sent ? <p role="status" className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">Si un compte correspond à cette adresse, un e-mail vient d’être envoyé. Le lien est valable 30 minutes.</p> : <AccountForm id="forgot-password" fields={fields} submitLabel="Envoyer le lien" onSubmit={submit}/>}<Link to={ROUTES.login} className="mt-6 inline-block text-sm font-bold text-blue-700">Retour à la connexion</Link></AccountCard>
}
export default ForgotPasswordPage
