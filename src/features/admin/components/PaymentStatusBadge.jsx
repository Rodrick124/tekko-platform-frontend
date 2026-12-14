import { PAYMENT_STATUSES } from '../paymentOptions.js'
import AdminBadge from './AdminBadge.jsx'

const TONES = { initializing: 'info', pending: 'info', confirmed: 'success', failed: 'danger', cancelled: 'neutral' }
function PaymentStatusBadge({ status }) { return <AdminBadge tone={TONES[status]}>{PAYMENT_STATUSES[status] ?? status}</AdminBadge> }
export default PaymentStatusBadge
