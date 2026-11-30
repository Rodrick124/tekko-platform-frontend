import { ArrowLeft, ExternalLink, RefreshCw } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import AsyncState from '../../../components/common/AsyncState.jsx'
import { ROUTES } from '../../../constants/routes.js'
import useApi from '../../../hooks/useApi.js'
import paymentService from '../../../services/paymentService.js'
import PaymentStatusCard from '../components/PaymentStatusCard.jsx'

function PaymentStatusPage() {
  const { reference } = useParams()
  const { data: payment, error, loading, reload } = useApi(reference, (signal) => paymentService.getStatus(reference, signal))
  return <section className="py-14"><div className="mx-auto max-w-4xl px-4 lg:px-8"><AsyncState loading={loading} error={error} onRetry={reload}>{payment && <><PaymentStatusCard status={payment.status} reference={payment.reference} isOpen={payment.isOpen}/><p className="mt-4 text-center text-sm text-slate-600">{payment.provider.name} • {payment.provider.category}</p><div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">{payment.status === 'confirmed' && <Link to={`/contact-debloque/${payment.provider.id}`} className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white"><ExternalLink size={17}/>Vérifier l’accès au contact</Link>}{payment.isOpen && <button type="button" onClick={reload} className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white"><RefreshCw size={17}/>Actualiser</button>}</div></>}</AsyncState><div className="mt-6 text-center"><Link to={ROUTES.clientPayments} className="inline-flex items-center gap-2 text-sm font-bold text-blue-700"><ArrowLeft size={17}/>Mes paiements</Link></div></div></section>
}
export default PaymentStatusPage
