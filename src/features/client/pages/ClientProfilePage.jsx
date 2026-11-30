import toast from 'react-hot-toast'
import useAuth from '../../../hooks/useAuth.js'
import userService from '../../../services/userService.js'
import { isValidPhone, PHONE_MESSAGE } from '../../../utils/phone.js'
import AccountForm from '../../auth/components/AccountForm.jsx'
import ClientPage from '../components/ClientPage.jsx'

function ClientProfilePage() {
  const { setUser, user } = useAuth()
  const fields = [
    { name: 'fullName', label: 'Nom complet', autoComplete: 'name', initial: user.fullName },
    { name: 'email', label: 'Adresse e-mail', type: 'email', autoComplete: 'email', initial: user.email },
    { name: 'phone', label: 'Numéro de téléphone', type: 'tel', autoComplete: 'tel', initial: user.phone ?? '' },
    { name: 'currentPassword', label: 'Mot de passe actuel (pour modifier l’e-mail ou le téléphone)', type: 'password', autoComplete: 'current-password', required: false },
  ]
  const submit = async ({ currentPassword, ...profile }) => {
    const { data } = await userService.updateProfile({ ...profile, ...(currentPassword ? { currentPassword } : {}) })
    setUser(data)
    toast.success('Votre profil a été modifié.')
  }
  return <ClientPage title="Profil client"><div className="max-w-lg rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200"><AccountForm id="profile" fields={fields} submitLabel="Enregistrer" onSubmit={submit} validate={({ phone }) => (isValidPhone(phone) ? {} : { phone: PHONE_MESSAGE })}/></div></ClientPage>
}
export default ClientProfilePage
