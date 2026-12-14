import { Link } from 'react-router-dom'
import { ROUTES } from '../../../constants/routes.js'
import useApi from '../../../hooks/useApi.js'
import useAuth from '../../../hooks/useAuth.js'
import adminService from '../../../services/adminService.js'
import { getToday, isDay } from '../../../utils/days.js'
import formatDateTime from '../../../utils/formatDateTime.js'
import { ACTIONS, ENTITY_TYPES, formatValue, getFieldLabel } from '../auditOptions.js'
import AdminDataTable from '../components/AdminDataTable.jsx'
import AdminField from '../components/AdminField.jsx'
import AdminHeader from '../components/AdminHeader.jsx'
import AdminList from '../components/AdminList.jsx'
import AdminPage from '../components/AdminPage.jsx'
import useListParams from '../hooks/useListParams.js'

const ENTITY_LINKS = {
  provider: (id) => `/admin/prestataires/${id}/modifier`,
  payment: (id) => `/admin/transactions/${id}`,
  category: () => ROUTES.adminCategories,
}

/** The API gives values only for safe fields. For the others, it only says that they changed. */
function Changes({ changes, entityType }) {
  if (!changes.length) return <span className="text-slate-500">Aucune</span>
  const withValues = changes.filter((change) => 'to' in change)
  const others = changes.filter((change) => !('to' in change)).map(({ field }) => getFieldLabel(field))
  return <ul className="space-y-1">
    {withValues.map(({ field, from, to }) => <li key={field}><span className="text-slate-600">{getFieldLabel(field)} : </span>{from !== null && `${formatValue(from, field, entityType)} → `}<strong>{formatValue(to, field, entityType)}</strong></li>)}
    {others.length > 0 && <li><span className="text-slate-600">Champs modifiés : </span>{others.join(', ')}</li>}
  </ul>
}

function AuditRow({ entry, userId }) {
  const { actor, action, entityType, entityId, changes, ip, requestId, createdAt } = entry
  const getLink = ENTITY_LINKS[entityType]
  return <tr className="align-top">
    <td className="whitespace-nowrap px-4 py-3"><time dateTime={createdAt}>{formatDateTime(createdAt)}</time></td>
    <th scope="row" className="min-w-44 px-4 py-3">{ACTIONS[action] ?? action}</th>
    <td className="px-4 py-3"><span className="block text-xs text-slate-600">{ENTITY_TYPES[entityType] ?? entityType}</span>{getLink ? <Link to={getLink(entityId)} className="font-semibold text-blue-700 hover:underline">{entityId}</Link> : <span className="text-xs">{entityId}</span>}</td>
    <td className="min-w-64 px-4 py-3"><Changes changes={changes} entityType={entityType}/></td>
    <td className="min-w-48 px-4 py-3">{actor === userId ? <strong>Vous</strong> : <span className="text-xs">{actor}</span>}<details className="mt-1 text-xs"><summary className="w-fit cursor-pointer text-blue-700">Détails techniques</summary><dl className="mt-1 space-y-1 text-slate-600"><div><dt className="inline">Adresse IP : </dt><dd className="inline">{ip ?? 'inconnue'}</dd></div><div><dt className="inline">Requête : </dt><dd className="inline wrap-anywhere">{requestId}</dd></div></dl></details></td>
  </tr>
}

function AdminAuditLogsPage() {
  const { user } = useAuth()
  const { page, getText, getOption, setParam } = useListParams()
  const action = getOption('action', ACTIONS)
  const entityType = getOption('type', ENTITY_TYPES)
  const entityId = getText('element')
  const isMine = getText('auteur') === 'moi'
  const from = getText('du')
  const to = getText('au')
  const onChange = (key) => (event) => setParam(key, event.target.value)

  const params = {
    action: action || undefined,
    entityType: entityType || undefined,
    entityId: entityId.trim() || undefined,
    actor: isMine ? user.id : undefined,
    // Ignore a date that is still being typed.
    from: isDay(from) ? from : undefined,
    to: isDay(to) ? to : undefined,
    page,
  }
  const result = useApi(`audit-logs:${JSON.stringify(params)}`, (signal) => adminService.listAuditLogs(params, signal), { delay: 300 })

  return <AdminPage>
    <AdminHeader title="Journaux d’audit" text="Toutes les actions des administrateurs. Ce journal ne peut pas être modifié."/>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <AdminField as="select" label="Action" value={action} onChange={onChange('action')}><option value="">Toutes</option>{Object.entries(ACTIONS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</AdminField>
      <AdminField as="select" label="Type d’élément" value={entityType} onChange={onChange('type')}><option value="">Tous</option>{Object.entries(ENTITY_TYPES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</AdminField>
      <AdminField label="Identifiant complet" type="search" maxLength={100} placeholder="p-001 ou TK-…" value={entityId} onChange={onChange('element')}/>
      <AdminField as="select" label="Administrateur" value={isMine ? 'moi' : ''} onChange={onChange('auteur')}><option value="">Tous</option><option value="moi">Moi</option></AdminField>
      <AdminField label="À partir du" type="date" max={to || getToday()} value={from} onChange={onChange('du')}/>
      <AdminField label="Jusqu’au" type="date" min={from} max={getToday()} value={to} onChange={onChange('au')}/>
    </div>
    <AdminList result={result} page={page} onPageChange={(value) => setParam('page', String(value))} empty="Aucune action ne correspond à ces critères.">{(entries) => <AdminDataTable caption="Actions des administrateurs" headers={['Date', 'Action', 'Élément', 'Modifications', 'Administrateur']}>{entries.map((entry) => <AuditRow key={entry.id} entry={entry} userId={user.id}/>)}</AdminDataTable>}</AdminList>
  </AdminPage>
}
export default AdminAuditLogsPage
