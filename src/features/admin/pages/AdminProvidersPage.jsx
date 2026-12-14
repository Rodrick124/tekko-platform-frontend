import { Plus } from 'lucide-react'
import { useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import AsyncState from '../../../components/common/AsyncState.jsx'
import EmptyState from '../../../components/common/EmptyState.jsx'
import Badge from '../../../components/ui/Badge.jsx'
import Pagination from '../../../components/ui/Pagination.jsx'
import { ROUTES } from '../../../constants/routes.js'
import useApi from '../../../hooks/useApi.js'
import adminService from '../../../services/adminService.js'
import AdminDataTable from '../components/AdminDataTable.jsx'
import AdminField from '../components/AdminField.jsx'
import AdminHeader from '../components/AdminHeader.jsx'
import AdminPage from '../components/AdminPage.jsx'
import ProviderStatusBadge from '../components/ProviderStatusBadge.jsx'
import { PROVIDER_STATUSES } from '../providerOptions.js'

const SORTS = {
  recents: { label: 'Plus récents', sort: 'createdAt', order: 'desc' },
  nom: { label: 'Nom', sort: 'name', order: 'asc' },
  evaluation: { label: 'Meilleure évaluation', sort: 'rating', order: 'desc' },
  ordre: { label: 'Ordre d’affichage', sort: 'displayOrder', order: 'asc' },
}

function ProviderRow({ provider }) {
  return <tr>
    <th scope="row" className="px-4 py-3"><Link to={`/admin/prestataires/${provider.id}/modifier`} className="font-bold text-blue-700 hover:underline">{provider.name}</Link><span className="mt-0.5 flex items-center gap-2 text-xs font-normal text-slate-500">{provider.id}{provider.isDemo && <Badge>Démo</Badge>}</span></th>
    <td className="px-4 py-3">{provider.category}</td>
    <td className="px-4 py-3">{provider.district}, {provider.city}</td>
    <td className="px-4 py-3"><ProviderStatusBadge status={provider.status}/></td>
    <td className="whitespace-nowrap px-4 py-3">{provider.verified ? 'Complète' : 'Incomplète'}</td>
  </tr>
}

function AdminProvidersPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const search = searchParams.get('recherche') ?? ''
  const status = Object.hasOwn(PROVIDER_STATUSES, searchParams.get('statut')) ? searchParams.get('statut') : ''
  const category = searchParams.get('categorie') ?? ''
  const sortKey = Object.hasOwn(SORTS, searchParams.get('tri')) ? searchParams.get('tri') : 'recents'
  const requestedPage = searchParams.get('page') ?? ''
  const page = /^[1-9]\d{0,4}$/.test(requestedPage) ? Number(requestedPage) : 1

  const updateParam = (key, value) => setSearchParams((current) => {
    const next = new URLSearchParams(current)
    if (value) next.set(key, value)
    else next.delete(key)
    if (key !== 'page') next.delete('page')
    return next
  }, { replace: true })

  const { sort, order } = SORTS[sortKey]
  const params = { search: search || undefined, status: status || undefined, category: category || undefined, sort, order, page }
  // Wait until the admin stops typing.
  const { data, meta, error, loading, reload } = useApi(JSON.stringify(params), (signal) => adminService.listProviders(params, signal), { delay: 300 })
  const categories = useApi('admin-categories', adminService.getCategories).data ?? []

  // If the link's page no longer exists, go to the last one.
  const totalPages = meta?.totalPages ?? 0
  useEffect(() => {
    if (totalPages && page > totalPages) setSearchParams((current) => { const next = new URLSearchParams(current); next.set('page', String(totalPages)); return next }, { replace: true })
  }, [page, setSearchParams, totalPages])

  return <AdminPage>
    <AdminHeader title="Prestataires" text={meta ? `${meta.total} résultat${meta.total > 1 ? 's' : ''}` : 'Chargement…'}><Link to={ROUTES.adminProviderNew} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700"><Plus size={17} aria-hidden="true"/>Ajouter un prestataire</Link></AdminHeader>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <AdminField label="Rechercher" type="search" maxLength={100} placeholder="Nom, métier ou service" value={search} onChange={(event) => updateParam('recherche', event.target.value)}/>
      <AdminField as="select" label="Statut" value={status} onChange={(event) => updateParam('statut', event.target.value)}><option value="">Tous</option>{Object.entries(PROVIDER_STATUSES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</AdminField>
      <AdminField as="select" label="Catégorie" value={category} onChange={(event) => updateParam('categorie', event.target.value)}><option value="">Toutes</option>{categories.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}</AdminField>
      <AdminField as="select" label="Trier par" value={sortKey} onChange={(event) => updateParam('tri', event.target.value)}>{Object.entries(SORTS).map(([value, { label }]) => <option key={value} value={value}>{label}</option>)}</AdminField>
    </div>
    <AsyncState loading={loading} error={error} onRetry={reload}>{data && (data.length ? <AdminDataTable caption="Prestataires" headers={['Nom', 'Catégorie', 'Lieu', 'Statut', 'Vérification']}>{data.map((provider) => <ProviderRow key={provider.id} provider={provider}/>)}</AdminDataTable> : <EmptyState message="Aucun prestataire ne correspond à ces critères."/>)}</AsyncState>
    {totalPages > 1 && <Pagination page={Math.min(page, totalPages)} totalPages={totalPages} onChange={(value) => updateParam('page', String(value))}/>}
  </AdminPage>
}
export default AdminProvidersPage
