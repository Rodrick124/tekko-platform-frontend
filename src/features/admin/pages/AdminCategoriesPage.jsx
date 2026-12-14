import { Plus } from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import { ROUTES } from '../../../constants/routes.js'
import useApi from '../../../hooks/useApi.js'
import adminService from '../../../services/adminService.js'
import AdminBadge from '../components/AdminBadge.jsx'
import AdminButton from '../components/AdminButton.jsx'
import AdminDataTable from '../components/AdminDataTable.jsx'
import AdminDialog from '../components/AdminDialog.jsx'
import AdminField from '../components/AdminField.jsx'
import AdminHeader from '../components/AdminHeader.jsx'
import AdminList from '../components/AdminList.jsx'
import AdminPage from '../components/AdminPage.jsx'
import CategoryForm from '../components/CategoryForm.jsx'
import useListParams from '../hooks/useListParams.js'

const STATES = { actives: { label: 'Actives', isActive: true }, inactives: { label: 'Inactives', isActive: false } }

function AdminCategoriesPage() {
  const { page, getOption, setParam } = useListParams()
  const state = getOption('etat', STATES)
  const params = { isActive: STATES[state]?.isActive, limit: 50, page }
  const result = useApi(`categories:${JSON.stringify(params)}`, (signal) => adminService.listCategories(params, signal))
  // Holds { category }, without a category for a new one.
  const [editing, setEditing] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  const save = async (values) => {
    const { category } = editing
    if (category && !Object.keys(values).length) {
      toast('Aucune modification à enregistrer.')
      setEditing(null)
      return
    }
    if (category) await adminService.updateCategory(category.id, values)
    else await adminService.createCategory(values)
    toast.success(category ? 'La catégorie a été enregistrée.' : 'La catégorie a été créée.')
    setEditing(null)
    result.reload()
  }
  const remove = async ({ id, name }) => {
    if (!window.confirm(`Supprimer définitivement la catégorie « ${name} » ?`)) return
    setDeletingId(id)
    try {
      await adminService.deleteCategory(id)
      toast.success('La catégorie a été supprimée.')
      result.reload()
    } catch (error) {
      toast.error(error.message)
    } finally {
      setDeletingId(null)
    }
  }

  return <AdminPage>
    <AdminHeader title="Catégories" text="Une catégorie utilisée par un prestataire ne peut pas être supprimée, ni désactivée si ce prestataire est publié."><AdminButton variant="primary" onClick={() => setEditing({})}><Plus size={17} aria-hidden="true"/>Ajouter une catégorie</AdminButton></AdminHeader>
    <AdminField as="select" label="État" className="max-w-xs" value={state} onChange={(event) => setParam('etat', event.target.value)}><option value="">Toutes</option>{Object.entries(STATES).map(([value, { label }]) => <option key={value} value={value}>{label}</option>)}</AdminField>
    <AdminList result={result} page={page} onPageChange={(value) => setParam('page', String(value))} empty={state ? 'Aucune catégorie ne correspond à ce filtre.' : 'Aucune catégorie pour le moment. Ajoutez-en une pour classer les prestataires.'}>{(categories) => <AdminDataTable caption="Catégories" headers={['Ordre', 'Nom', 'Description', 'État', 'Actions']}>{categories.map((category) => <tr key={category.id}>
      <td className="px-4 py-3 tabular-nums">{category.displayOrder}</td>
      <th scope="row" className="min-w-48 px-4 py-3"><Link to={`${ROUTES.adminProviders}?categorie=${category.id}`} className="font-bold text-blue-700 hover:underline">{category.name}</Link><span className="mt-0.5 block text-xs font-normal text-slate-500">{category.id}</span></th>
      <td className="min-w-64 px-4 py-3 text-slate-600">{category.description}</td>
      <td className="px-4 py-3"><AdminBadge tone={category.isActive ? 'success' : 'neutral'}>{category.isActive ? 'Active' : 'Inactive'}</AdminBadge></td>
      <td className="px-4 py-3"><div className="flex gap-2"><AdminButton aria-label={`Modifier ${category.name}`} onClick={() => setEditing({ category })}>Modifier</AdminButton><AdminButton aria-label={`Supprimer ${category.name}`} disabled={deletingId === category.id} onClick={() => remove(category)}>Supprimer</AdminButton></div></td>
    </tr>)}</AdminDataTable>}</AdminList>
    {editing && <AdminDialog title={editing.category ? `Modifier ${editing.category.name}` : 'Nouvelle catégorie'} onClose={() => setEditing(null)}><CategoryForm category={editing.category} onSubmit={save}/></AdminDialog>}
  </AdminPage>
}
export default AdminCategoriesPage
