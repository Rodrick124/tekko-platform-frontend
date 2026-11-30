import { Headphones, MapPin, SlidersHorizontal } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import AsyncState from '../../../components/common/AsyncState.jsx'
import EmptyState from '../../../components/common/EmptyState.jsx'
import Pagination from '../../../components/ui/Pagination.jsx'
import useApi from '../../../hooks/useApi.js'
import providerService, { loadGroup, toProviderParams } from '../../../services/providerService.js'
import ActiveFilterChips from '../components/ActiveFilterChips.jsx'
import ProviderFilters from '../components/ProviderFilters.jsx'
import ProviderSearchBar from '../components/ProviderSearchBar.jsx'
import ProvidersGrid from '../components/ProvidersGrid.jsx'
import ProvidersHero from '../components/ProvidersHero.jsx'
import UnlockExplanationSection from '../components/UnlockExplanationSection.jsx'

const PAGE_SIZE = 4
const PREVIEW_SIZE = 6
function NeighborhoodGroup({ group, filters }) {
  const [expanded, setExpanded] = useState(false)
  // The parent's key resets this component when the filters change.
  const all = useApi(expanded ? 'all' : null, (signal) => loadGroup(filters, group, signal))

  return <section aria-label={`Prestataires à ${group.district}, ${group.city}`} className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-blue-100 pb-3">
      <h3 className="flex items-center gap-2 text-lg font-bold text-slate-800"><MapPin size={20} className="text-blue-700"/>{group.district} <span className="text-sm font-medium text-slate-500">· {group.city}</span></h3>
      <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-800">{group.total} prestataire{group.total > 1 ? 's' : ''}</span>
    </div>
    <ProvidersGrid providers={all.data ?? group.providers}/>
    {expanded && !all.data && <AsyncState loading={all.loading} error={all.error} onRetry={all.reload}/>}
    {group.total > group.providers.length && <button type="button" onClick={() => setExpanded((value) => !value)} aria-expanded={expanded} className="rounded-lg border border-blue-200 bg-white px-4 py-2 text-xs font-bold text-blue-700 hover:bg-blue-50">{expanded ? 'Voir moins' : `Voir les ${group.total - group.providers.length} autres prestataires de ${group.district}`}</button>}
  </section>
}

function ProvidersPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const listTop = useRef(null)
  const search = searchParams.get('recherche') || searchParams.get('service') || ''
  const filters = { category: searchParams.get('categorie') || '', availability: searchParams.get('disponibilite') || '', sort: searchParams.get('tri') || 'pertinence' }
  const location = searchParams.get('localisation') || ''

  const updateParam = (key, value) => { const next = new URLSearchParams(searchParams); next.delete('service'); if (value) next.set(key, value); else next.delete(key); if (key !== 'page') next.delete('page'); setSearchParams(next, { replace: true }) }
  const reset = () => setSearchParams({}, { replace: true })

  const requestedPage = searchParams.get('page') ?? ''
  const page = /^[1-9]\d{0,5}$/.test(requestedPage) ? Number(requestedPage) : 1
  const params = { ...toProviderParams(searchParams), page, limit: PAGE_SIZE, preview: PREVIEW_SIZE }
  // Wait until the user stops typing.
  const results = useApi(JSON.stringify(params), (signal) => providerService.listGrouped(params, signal), { delay: 300 })
  const locationOptions = useApi('locations', providerService.getLocations).data ?? []
  const categories = useApi('categories', providerService.getCategories).data ?? []

  const groups = results.data ?? []
  const { totalGroups = 0, totalPages = 0, totalProviders } = results.meta ?? {}
  const shownPages = Math.max(1, totalPages)

  // If the link's page no longer exists, go to the last one.
  useEffect(() => {
    if (totalPages && page > totalPages) setSearchParams((current) => { const next = new URLSearchParams(current); next.set('page', String(totalPages)); return next }, { replace: true })
  }, [page, setSearchParams, totalPages])

  const changePage = (nextPage) => { updateParam('page', String(nextPage)); window.requestAnimationFrame(() => listTop.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })) }
  const categoryName = categories.find((item) => item.id === filters.category)?.name
  const activeFilters = [{ key: 'recherche', label: search && `Recherche : ${search}` }, { key: 'categorie', label: categoryName }, { key: 'localisation', label: location && `Lieu : ${location}` }, { key: 'disponibilite', label: filters.availability === 'maintenant' ? 'Disponible maintenant' : filters.availability === 'plus-tard' ? 'Disponible plus tard' : '' }].filter((item) => item.label)

  return <><ProvidersHero resultCount={totalProviders}/><section className="bg-[#f8f9ff] pb-14"><div className="mx-auto max-w-6xl px-4 lg:px-8"><div className="-translate-y-1 rounded-2xl bg-blue-50 p-4 shadow-sm ring-1 ring-blue-100"><ProviderSearchBar search={search} location={location} locationOptions={locationOptions} onSearchChange={(value)=>updateParam('recherche', value)} onLocationChange={(value)=>updateParam('localisation', value)}/><div className="mt-3"><ProviderFilters categories={categories} filters={filters} onChange={updateParam} onReset={reset}/></div><div className="mt-3"><ActiveFilterChips items={activeFilters} onRemove={(key)=>updateParam(key, '')} onReset={reset}/></div></div><div className="-mx-4 mt-4 overflow-x-auto bg-blue-50 px-4 py-4 lg:mx-0 lg:rounded-xl"><div className="flex min-w-max gap-2"><button type="button" onClick={()=>updateParam('categorie','')} className={`rounded-full px-4 py-2 text-xs font-bold ${!filters.category?'bg-blue-600 text-white':'bg-white text-slate-700'}`}>Tous les prestataires</button>{categories.map((category)=><button type="button" key={category.id} onClick={()=>updateParam('categorie',category.id)} className={`rounded-full px-4 py-2 text-xs font-semibold ${filters.category===category.id?'bg-blue-600 text-white':'bg-white text-slate-700 hover:text-blue-700'}`}>{category.name}</button>)}</div></div><div ref={listTop} className="scroll-mt-24 pt-10"><div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end"><div><h2 className="text-2xl font-bold">Prestataires par quartier</h2><p className="mt-1 text-xs text-slate-500">Identité vérifiée, compétences validées et évaluations fictives.</p></div><p className="text-xs text-slate-500">{groups.length ? `${(page-1)*PAGE_SIZE+1}–${Math.min(page*PAGE_SIZE,totalGroups)} quartiers sur ${totalGroups} · ${totalProviders} prestataires` : results.data ? '0 résultat' : ''}</p></div><AsyncState loading={results.loading} error={results.error} onRetry={results.reload}>{groups.length?<div className="space-y-10">{groups.map((group)=><NeighborhoodGroup key={JSON.stringify([params,group.city,group.district])} group={group} filters={toProviderParams(searchParams)}/>)}</div>:<div className="rounded-2xl bg-white p-5"><EmptyState message="Aucun prestataire ne correspond à ces critères."/><button type="button" onClick={reset} className="mx-auto mt-4 flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white"><SlidersHorizontal size={17}/>Réinitialiser les filtres</button></div>}</AsyncState><div className="mt-8 flex flex-col items-center justify-between gap-4 sm:flex-row"><p className="text-xs text-slate-500">Page {Math.min(page, shownPages)} sur {shownPages}</p><Pagination page={Math.min(page, shownPages)} totalPages={shownPages} onChange={changePage}/></div><aside className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl bg-blue-100 p-6 sm:flex-row sm:items-center"><div className="flex gap-4"><span className="grid size-12 shrink-0 place-items-center rounded-xl bg-blue-600 text-white"><Headphones/></span><p className="text-sm"><strong className="block">Vous ne trouvez pas votre quartier ou métier précis ?</strong><span className="text-xs text-slate-600">Modifiez les filtres ou consultez l’ensemble des prestataires locaux.</span></p></div><button type="button" onClick={reset} className="rounded-xl bg-white px-5 py-3 text-xs font-bold text-blue-700 shadow-sm">Voir tout l’annuaire</button></aside></div></div></section><UnlockExplanationSection/></>
}
export default ProvidersPage
