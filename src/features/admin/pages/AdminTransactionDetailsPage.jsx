import { ArrowLeft, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { Link, useParams } from 'react-router-dom'
import AsyncState from '../../../components/common/AsyncState.jsx'
import { ROUTES } from '../../../constants/routes.js'
import useApi from '../../../hooks/useApi.js'
import useLastData from '../../../hooks/useLastData.js'
import adminService from '../../../services/adminService.js'
import formatCurrency from '../../../utils/formatCurrency.js'
import formatDateTime from '../../../utils/formatDateTime.js'
import AdminBadge from '../components/AdminBadge.jsx'
import AdminButton from '../components/AdminButton.jsx'
import AdminDialog from '../components/AdminDialog.jsx'
import AdminHeader from '../components/AdminHeader.jsx'
import AdminPage from '../components/AdminPage.jsx'
import AdminPanel from '../components/AdminPanel.jsx'
import PaymentHistory from '../components/PaymentHistory.jsx'
import PaymentStatusBadge from '../components/PaymentStatusBadge.jsx'
import ResolveFailedForm from '../components/ResolveFailedForm.jsx'
import ReviewDetails from '../components/ReviewDetails.jsx'
import ReviewForm from '../components/ReviewForm.jsx'
import { FAILURE_REASONS, METHODS, OPERATOR_STATUSES } from '../paymentOptions.js'

/** Rows without a value are hidden. */
function Details({ rows }) {
  return <dl className="grid gap-x-6 gap-y-4 text-sm sm:grid-cols-2">{rows.filter(([, value]) => value).map(([label, value]) => <div key={label} className="min-w-0"><dt className="text-xs text-slate-600">{label}</dt><dd className="mt-0.5 font-semibold wrap-anywhere">{value}</dd></div>)}</dl>
}

function Transaction({ payment, onChange }) {
  const [verifying, setVerifying] = useState(false)
  const [resolving, setResolving] = useState(false)
  const { provider, client, reference } = payment
  const date = (value) => value && formatDateTime(value)

  // The API makes the same checks, and also refuses if an operator check is in progress.
  const canVerify = payment.status !== 'confirmed' && payment.operatorStatus !== 'not_sent'
  const canResolve = canVerify && payment.isOpen && payment.needsReview

  const verify = async () => {
    setVerifying(true)
    try {
      const { data, isScheduled } = await adminService.verifyTransaction(reference)
      if (isScheduled) toast('Une vérification est programmée. Actualisez la page dans quelques secondes.')
      else if (data.status === 'confirmed') toast.success('L’opérateur a confirmé le paiement.')
      else toast(`Vérification terminée. Statut chez l’opérateur : ${OPERATOR_STATUSES[data.operatorStatus].toLowerCase()}.`)
      onChange()
    } catch (error) {
      toast.error(error.message)
    } finally {
      setVerifying(false)
    }
  }
  const review = async (values) => {
    await adminService.reviewTransaction(reference, values)
    toast.success(values.resolved ? 'Le signalement est traité.' : 'La note a été enregistrée.')
    onChange()
  }
  const resolve = async (proof) => {
    await adminService.resolveFailed(reference, proof)
    toast.success('Le paiement est clôturé comme échoué.')
    setResolving(false)
    onChange()
  }

  return <div className="grid items-start gap-6 xl:grid-cols-[1fr_24rem]">
    <div className="space-y-6 xl:order-last">
      <AdminPanel title="Opérateur">
        <Details rows={[
          ['Statut chez l’opérateur', OPERATOR_STATUSES[payment.operatorStatus]],
          ['Nombre de vérifications', String(payment.checkAttempts)],
          ['Dernière vérification', date(payment.lastCheckAt)],
          ['Prochaine vérification', date(payment.nextCheckAt)],
          ['Référence de l’opérateur', payment.operatorReference],
          ['Identifiant de transaction', payment.operatorTransactionId],
        ]}/>
        {canVerify && <AdminButton variant="primary" className="mt-5" disabled={verifying} onClick={verify}>{verifying ? 'Vérification…' : 'Vérifier maintenant'}</AdminButton>}
        {canResolve && <div className="mt-5 border-t border-slate-100 pt-5"><p className="text-sm leading-6 text-slate-600">Si les vérifications n’aboutissent pas et que l’opérateur prouve que le client n’a pas été débité :</p><AdminButton className="mt-3" onClick={() => setResolving(true)}>Clôturer comme échoué</AdminButton></div>}
      </AdminPanel>
      <AdminPanel title="Suivi">
        <ReviewDetails item={payment}/>
        {/* The key clears the form once its note has been added. */}
        <div className="mt-5 border-t border-slate-100 pt-5"><ReviewForm key={payment.reviewNote} needsReview={payment.needsReview} onSubmit={review}/></div>
      </AdminPanel>
    </div>
    <div className="space-y-6">
      <AdminPanel title="Paiement"><Details rows={[
        ['Montant', formatCurrency(payment.amount)],
        ['Opérateur', METHODS[payment.method] ?? payment.method],
        ['Client', client ? `${client.fullName} (${client.email})` : 'Compte introuvable'],
        ['Numéro du payeur', payment.payerPhoneMasked],
        ['Prestataire', <Link key="provider" to={`/admin/prestataires/${provider.id}/modifier`} className="text-blue-700 hover:underline">{provider.name}</Link>],
        ['Catégorie et lieu', `${provider.category}, ${provider.district}, ${provider.city}`],
        ['Créé le', date(payment.createdAt)],
        ['Confirmé le', date(payment.confirmedAt)],
        ['Annulation demandée le', date(payment.cancelRequestedAt)],
        ['Autorisation valable jusqu’au', date(payment.authorizationExpiresAt)],
        ['Motif de l’échec', payment.failureReason && FAILURE_REASONS[payment.failureReason]],
      ]}/></AdminPanel>
      <AdminPanel title="Historique"><PaymentHistory events={payment.events}/></AdminPanel>
    </div>
    {resolving && <AdminDialog title="Clôturer comme échoué" onClose={() => setResolving(false)}><ResolveFailedForm onSubmit={resolve}/></AdminDialog>}
  </div>
}

function TransactionDetails({ reference }) {
  const { data, error, loading, reload } = useApi(reference, (signal) => adminService.getTransaction(reference, signal))
  const payment = useLastData(data)
  return <>
    <AdminHeader title={reference} text={payment?.isOpen ? 'L’opérateur n’a pas encore donné de résultat définitif. Le client peut encore être débité.' : undefined}><div className="flex flex-wrap items-center gap-3">{payment && <><PaymentStatusBadge status={payment.status}/>{payment.needsReview && <AdminBadge tone="warning">À vérifier</AdminBadge>}</>}<AdminButton onClick={reload} disabled={loading}><RefreshCw size={16} aria-hidden="true" className={loading ? 'animate-spin' : ''}/>Actualiser</AdminButton></div></AdminHeader>
    <AsyncState loading={loading && !payment} error={error} onRetry={reload}>{payment && <Transaction payment={payment} onChange={reload}/>}</AsyncState>
  </>
}

function AdminTransactionDetailsPage() {
  const { reference } = useParams()
  return <AdminPage><Link to={ROUTES.adminTransactions} className="inline-flex items-center gap-2 text-sm font-bold text-blue-700 hover:underline"><ArrowLeft size={17} aria-hidden="true"/>Toutes les transactions</Link><TransactionDetails key={reference} reference={reference}/></AdminPage>
}
export default AdminTransactionDetailsPage
