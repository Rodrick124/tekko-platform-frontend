import { Link } from 'react-router-dom'
import useApi from '../../../hooks/useApi.js'
import adminService from '../../../services/adminService.js'
import { getToday, isDay } from '../../../utils/days.js'
import formatCurrency from '../../../utils/formatCurrency.js'
import formatDateTime from '../../../utils/formatDateTime.js'
import formatNumber from '../../../utils/formatNumber.js'
import AdminBadge from '../components/AdminBadge.jsx'
import AdminDataTable from '../components/AdminDataTable.jsx'
import AdminField from '../components/AdminField.jsx'
import AdminHeader from '../components/AdminHeader.jsx'
import AdminList from '../components/AdminList.jsx'
import AdminPage from '../components/AdminPage.jsx'
import PaymentStatusBadge from '../components/PaymentStatusBadge.jsx'
import useListParams from '../hooks/useListParams.js'
import { METHODS, PAYMENT_STATUSES } from '../paymentOptions.js'

const FOLLOW_UPS = {
  verifier: { label: 'À vérifier', filter: { needsReview: true } },
  ouverts: { label: 'Sans résultat définitif', filter: { isOpen: true } },
}

function TransactionRow({ payment }) {
  return <tr>
    <th scope="row" className="px-4 py-3"><Link to={`/admin/transactions/${payment.reference}`} className="whitespace-nowrap font-bold text-blue-700 hover:underline">{payment.reference}</Link><span className="mt-0.5 block whitespace-nowrap text-xs font-normal text-slate-500">{formatDateTime(payment.createdAt)}</span></th>
    <td className="px-4 py-3">{payment.client?.fullName ?? 'Compte introuvable'}</td>
    <td className="px-4 py-3">{payment.provider.name}</td>
    <td className="whitespace-nowrap px-4 py-3 tabular-nums">{formatCurrency(payment.amount)}</td>
    <td className="whitespace-nowrap px-4 py-3">{METHODS[payment.method] ?? payment.method}</td>
    <td className="px-4 py-3"><div className="flex flex-wrap gap-1.5"><PaymentStatusBadge status={payment.status}/>{payment.needsReview && <AdminBadge tone="warning">À vérifier</AdminBadge>}</div></td>
  </tr>
}

function AdminTransactionsPage() {
  const { page, getText, getOption, setParam } = useListParams()
  const reference = getText('reference')
  const status = getOption('statut', PAYMENT_STATUSES)
  const method = getOption('operateur', METHODS)
  const followUp = getOption('suivi', FOLLOW_UPS)
  const from = getText('du')
  const to = getText('au')
  const onChange = (key) => (event) => setParam(key, event.target.value)

  const params = {
    // The API only finds complete references, which are in capitals.
    reference: reference.trim().toUpperCase() || undefined,
    status: status || undefined,
    method: method || undefined,
    ...FOLLOW_UPS[followUp]?.filter,
    // Ignore a date that is still being typed.
    from: isDay(from) ? from : undefined,
    to: isDay(to) ? to : undefined,
    page,
  }
  const result = useApi(`transactions:${JSON.stringify(params)}`, (signal) => adminService.listTransactions(params, signal), { delay: 300 })
  const total = result.meta?.total

  return <AdminPage>
    <AdminHeader title="Transactions" text={total === undefined ? 'Chargement…' : `${formatNumber(total)} paiement${total > 1 ? 's' : ''}`}/>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <AdminField label="Référence complète" type="search" maxLength={100} placeholder="TK-…" value={reference} onChange={onChange('reference')}/>
      <AdminField as="select" label="Suivi" value={followUp} onChange={onChange('suivi')}><option value="">Tous les paiements</option>{Object.entries(FOLLOW_UPS).map(([value, { label }]) => <option key={value} value={value}>{label}</option>)}</AdminField>
      <AdminField as="select" label="Statut" value={status} onChange={onChange('statut')}><option value="">Tous</option>{Object.entries(PAYMENT_STATUSES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</AdminField>
      <AdminField as="select" label="Opérateur" value={method} onChange={onChange('operateur')}><option value="">Tous</option>{Object.entries(METHODS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</AdminField>
      <AdminField label="Créé à partir du" type="date" max={to || getToday()} value={from} onChange={onChange('du')}/>
      <AdminField label="Créé jusqu’au" type="date" min={from} max={getToday()} value={to} onChange={onChange('au')}/>
    </div>
    <AdminList result={result} page={page} onPageChange={(value) => setParam('page', String(value))} empty="Aucun paiement ne correspond à ces critères.">{(payments) => <AdminDataTable caption="Paiements" headers={['Référence', 'Client', 'Prestataire', 'Montant', 'Opérateur', 'Statut']}>{payments.map((payment) => <TransactionRow key={payment.reference} payment={payment}/>)}</AdminDataTable>}</AdminList>
  </AdminPage>
}
export default AdminTransactionsPage
