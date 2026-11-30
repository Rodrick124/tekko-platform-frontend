import { useState } from 'react'
import toast from 'react-hot-toast'
import authService from '../../../services/authService.js'
import userService from '../../../services/userService.js'
import { checkNewPassword } from '../../../utils/password.js'
import AccountForm from '../../auth/components/AccountForm.jsx'
import ClientPage from '../components/ClientPage.jsx'

const fields = [
  { name: 'currentPassword', label: 'Mot de passe actuel', type: 'password', autoComplete: 'current-password' },
  { name: 'newPassword', label: 'Nouveau mot de passe', type: 'password', autoComplete: 'new-password' },
  { name: 'confirmation', label: 'Confirmer le nouveau mot de passe', type: 'password', autoComplete: 'new-password' },
]

function validate({ newPassword, confirmation }) {
  const { password, ...errors } = checkNewPassword(newPassword, confirmation)
  return password ? { ...errors, newPassword: password } : errors
}

function ClientSettingsPage() {
  const [submitting, setSubmitting] = useState(false)
  const changePassword = async ({ currentPassword, newPassword }) => {
    await userService.changePassword({ currentPassword, newPassword })
    toast.success('Mot de passe modifié. Reconnectez-vous.')
  }
  const logoutAll = async () => {
    setSubmitting(true)
    try {
      await authService.logoutAll()
      toast.success('Toutes vos sessions ont été fermées.')
    } catch (error) {
      toast.error(error.message)
      setSubmitting(false)
    }
  }
  return <ClientPage title="Paramètres client"><div className="max-w-lg space-y-6"><section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200"><h2 className="mb-4 text-xl font-bold">Changer le mot de passe</h2><AccountForm id="change-password" fields={fields} submitLabel="Changer le mot de passe" onSubmit={changePassword} validate={validate}/></section><section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200"><h2 className="text-xl font-bold">Sessions</h2><p className="mt-2 text-sm text-slate-600">Vous serez déconnecté de tous vos appareils, y compris celui-ci.</p><button type="button" onClick={logoutAll} disabled={submitting} className="mt-4 rounded-xl border border-red-300 px-4 py-2.5 text-sm font-bold text-red-700 hover:bg-red-50 disabled:opacity-60">Se déconnecter partout</button></section></div></ClientPage>
}
export default ClientSettingsPage
