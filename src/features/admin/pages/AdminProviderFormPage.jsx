import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { Link, useNavigate, useParams } from 'react-router-dom'
import AsyncState from '../../../components/common/AsyncState.jsx'
import { ROUTES } from '../../../constants/routes.js'
import useApi from '../../../hooks/useApi.js'
import adminService from '../../../services/adminService.js'
import AdminHeader from '../components/AdminHeader.jsx'
import AdminPage from '../components/AdminPage.jsx'
import AdminPanel from '../components/AdminPanel.jsx'
import ProviderContactPanel from '../components/ProviderContactPanel.jsx'
import ProviderDetailsForm from '../components/ProviderDetailsForm.jsx'
import ProviderStatusPanel from '../components/ProviderStatusPanel.jsx'
import ProviderVerificationForm from '../components/ProviderVerificationForm.jsx'

function NewProvider() {
  const navigate = useNavigate()
  const create = async (values) => {
    const { data } = await adminService.createProvider(values)
    toast.success('Le brouillon a été créé.')
    navigate(`/admin/prestataires/${data.id}/modifier`, { replace: true })
  }
  return <><AdminHeader title="Nouveau prestataire" text="Le profil reste un brouillon jusqu’à sa vérification et sa publication."/><AdminPanel title="Informations"><ProviderDetailsForm onSubmit={create}/></AdminPanel></>
}

function ProviderEditor({ initialProvider }) {
  const [provider, setProvider] = useState(initialProvider)
  const save = async (changes) => {
    if (!Object.keys(changes).length) {
      toast('Aucune modification à enregistrer.')
      return
    }
    setProvider((await adminService.updateProvider(provider.id, changes)).data)
    toast.success('Les informations ont été enregistrées.')
  }
  return <>
    <AdminHeader title={provider.name} text={`${provider.id}${provider.isDemo ? ' • Profil de démonstration' : ''}`}>{provider.status === 'published' && <Link to={`/prestataires/${provider.id}`} className="text-sm font-bold text-blue-700 hover:underline">Voir le profil public</Link>}</AdminHeader>
    <div className="grid items-start gap-6 xl:grid-cols-[1fr_22rem]">
      <div className="space-y-6 xl:order-last"><ProviderStatusPanel provider={provider} onChange={setProvider}/><ProviderContactPanel providerId={provider.id}/></div>
      <div className="space-y-6">
        <AdminPanel title="Informations"><ProviderDetailsForm provider={provider} onSubmit={save}/></AdminPanel>
        <AdminPanel title="Vérification" text="Notez uniquement le résultat des contrôles. N’indiquez jamais de numéro de pièce d’identité ni de téléphone."><ProviderVerificationForm key={JSON.stringify(provider.verification)} provider={provider} onChange={setProvider}/></AdminPanel>
      </div>
    </div>
  </>
}

function ExistingProvider({ id }) {
  const { data, error, loading, reload } = useApi(id, (signal) => adminService.getProvider(id, signal))
  return <AsyncState loading={loading} error={error} onRetry={reload}>{data && <ProviderEditor initialProvider={data}/>}</AsyncState>
}

function AdminProviderFormPage() {
  const { id } = useParams()
  return <AdminPage><Link to={ROUTES.adminProviders} className="inline-flex items-center gap-2 text-sm font-bold text-blue-700 hover:underline"><ArrowLeft size={17} aria-hidden="true"/>Tous les prestataires</Link>{id ? <ExistingProvider key={id} id={id}/> : <NewProvider/>}</AdminPage>
}
export default AdminProviderFormPage
