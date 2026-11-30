import { useLocation, useNavigate } from 'react-router-dom'
import { ROUTES } from '../../../constants/routes.js'
import useAuth from '../../../hooks/useAuth.js'
import AccountCard from '../../auth/components/AccountCard.jsx'
import AccountForm from '../../auth/components/AccountForm.jsx'

const fields = [
  { name: 'email', label: 'Adresse e-mail', type: 'email', autoComplete: 'username' },
  { name: 'password', label: 'Mot de passe', type: 'password', autoComplete: 'current-password' },
]

function AdminLoginPage() {
  const { adminLogin } = useAuth()
  const navigate = useNavigate()
  const from = useLocation().state?.from
  const submit = async ({ email, password }) => {
    await adminLogin({ email, password })
    // Admin accounts cannot open client pages.
    const canReturn = from?.pathname.startsWith(ROUTES.admin)
    navigate(canReturn ? { pathname: from.pathname, search: from.search, hash: from.hash } : ROUTES.admin, { replace: true })
  }
  return <AccountCard title="Connexion administrateur" text="Cette connexion remplace toute session client dans ce navigateur."><AccountForm id="admin-login" fields={fields} submitLabel="Se connecter" onSubmit={submit}/></AccountCard>
}
export default AdminLoginPage
