import userService from '../../../services/userService.js'
import { PaymentList } from '../components/ActivityLists.jsx'
import ClientPage from '../components/ClientPage.jsx'
import PagedActivity from '../components/PagedActivity.jsx'

function PaymentHistoryPage() { return <ClientPage title="Historique des paiements"><PagedActivity load={userService.getPayments}>{(payments) => <PaymentList payments={payments}/>}</PagedActivity></ClientPage> }
export default PaymentHistoryPage
