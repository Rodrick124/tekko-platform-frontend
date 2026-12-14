import { useState } from 'react'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import useApi from '../../../hooks/useApi.js'
import adminService from '../../../services/adminService.js'
import formatDateTime from '../../../utils/formatDateTime.js'
import AdminBadge from '../components/AdminBadge.jsx'
import AdminButton from '../components/AdminButton.jsx'
import AdminDataTable from '../components/AdminDataTable.jsx'
import AdminDialog from '../components/AdminDialog.jsx'
import AdminField from '../components/AdminField.jsx'
import AdminHeader from '../components/AdminHeader.jsx'
import AdminList from '../components/AdminList.jsx'
import AdminPage from '../components/AdminPage.jsx'
import ReviewDetails from '../components/ReviewDetails.jsx'
import ReviewForm from '../components/ReviewForm.jsx'
import useListParams from '../hooks/useListParams.js'

const STATES = { actifs: { label: 'Actifs', status: 'active' }, termines: { label: 'Terminés', status: 'expired' } }
const FOLLOW_UPS = { verifier: 'À vérifier' }

function UnlockRow({ unlock, onReview }) {
  const { client, provider } = unlock
  return <tr>
    <th scope="row" className="px-4 py-3">{client?.fullName ?? 'Compte introuvable'}{client && <span className="mt-0.5 block text-xs font-normal text-slate-500">{client.email}</span>}</th>
    <td className="px-4 py-3">{provider ? <Link to={`/admin/prestataires/${provider.id}/modifier`} className="font-semibold text-blue-700 hover:underline">{provider.name}</Link> : 'Prestataire introuvable'}</td>
    <td className="whitespace-nowrap px-4 py-3">{formatDateTime(unlock.grantedAt)}</td>
    <td className="whitespace-nowrap px-4 py-3">{formatDateTime(unlock.expiresAt)}</td>
    <td className="px-4 py-3"><div className="flex flex-wrap gap-1.5"><AdminBadge tone={unlock.active ? 'success' : 'neutral'}>{unlock.active ? 'Actif' : 'Terminé'}</AdminBadge>{unlock.needsReview && <AdminBadge tone="warning">À vérifier</AdminBadge>}</div></td>
    <td className="px-4 py-3"><div className="flex items-center gap-4"><AdminButton aria-label={`Suivi de l’accès de ${client?.fullName ?? 'ce client'}`} onClick={onReview}>Suivi</AdminButton><Link to={`/admin/transactions/${unlock.reference}`} className="whitespace-nowrap font-bold text-blue-700 hover:underline">Paiement</Link></div></td>
  </tr>
}

function AdminUnlocksPage() {
  const { page, getOption, setParam } = useListParams()
  const state = getOption('etat', STATES)
  const followUp = getOption('suivi', FOLLOW_UPS)
  const params = { status: STATES[state]?.status, needsReview: followUp ? true : undefined, page }
  const result = useApi(`unlocks:${JSON.stringify(params)}`, (signal) => adminService.listUnlocks(params, signal))
  const [reviewed, setReviewed] = useState(null)

  const review = async (values) => {
    await adminService.reviewUnlock(reviewed.id, values)
    toast.success(values.resolved ? 'Le signalement est traité.' : 'La note a été enregistrée.')
    setReviewed(null)
    result.reload()
  }

  return <AdminPage>
    <AdminHeader title="Déblocages" text="Accès des clients aux contacts des prestataires. Leur durée ne peut pas être modifiée."/>
    <div className="grid gap-3 sm:grid-cols-2 lg:max-w-2xl">
      <AdminField as="select" label="État" value={state} onChange={(event) => setParam('etat', event.target.value)}><option value="">Tous</option>{Object.entries(STATES).map(([value, { label }]) => <option key={value} value={value}>{label}</option>)}</AdminField>
      <AdminField as="select" label="Suivi" value={followUp} onChange={(event) => setParam('suivi', event.target.value)}><option value="">Tous les déblocages</option>{Object.entries(FOLLOW_UPS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</AdminField>
    </div>
    <AdminList result={result} page={page} onPageChange={(value) => setParam('page', String(value))} empty={state || followUp ? 'Aucun déblocage ne correspond à ces critères.' : 'Aucun déblocage pour le moment.'}>{(unlocks) => <AdminDataTable caption="Déblocages" headers={['Client', 'Prestataire', 'Accordé le', 'Expire le', 'État', 'Actions']}>{unlocks.map((unlock) => <UnlockRow key={unlock.id} unlock={unlock} onReview={() => setReviewed(unlock)}/>)}</AdminDataTable>}</AdminList>
    {reviewed && <AdminDialog title={`Suivi de l’accès à ${reviewed.provider?.name ?? 'ce prestataire'}`} onClose={() => setReviewed(null)}><ReviewDetails item={reviewed}/><div className="mt-5 border-t border-slate-100 pt-5"><ReviewForm needsReview={reviewed.needsReview} onSubmit={review}/></div></AdminDialog>}
  </AdminPage>
}
export default AdminUnlocksPage
