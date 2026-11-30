import userService from '../../../services/userService.js'
import { UnlockList } from '../components/ActivityLists.jsx'
import ClientPage from '../components/ClientPage.jsx'
import PagedActivity from '../components/PagedActivity.jsx'

function ContactAccessPage() { return <ClientPage title="Mes accès"><PagedActivity load={userService.getUnlocks}>{(unlocks) => <UnlockList unlocks={unlocks}/>}</PagedActivity></ClientPage> }
export default ContactAccessPage
