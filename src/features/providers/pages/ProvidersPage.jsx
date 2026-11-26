import { Headphones, MapPin, SlidersHorizontal } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import EmptyState from '../../../components/common/EmptyState.jsx'
import Pagination from '../../../components/ui/Pagination.jsx'
import mockCategories from '../../../data/mockCategories.js'
import mockProviders from '../../../data/mockProviders.js'
import { getProviderLocationOptions, matchesProviderLocation } from '../../../utils/providerLocation.js'
import ActiveFilterChips from '../components/ActiveFilterChips.jsx'
import ProviderFilters from '../components/ProviderFilters.jsx'
import ProviderSearchBar from '../components/ProviderSearchBar.jsx'
import ProvidersGrid from '../components/ProvidersGrid.jsx'
import ProvidersHero from '../components/ProvidersHero.jsx'
import UnlockExplanationSection from '../components/UnlockExplanationSection.jsx'

const PAGE_SIZE = 4
const PREVIEW_SIZE = 6
const locationOptions = getProviderLocationOptions(mockProviders)
const normalize = (value = '') => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

function NeighborhoodGroup({ group }) {
  const [expanded, setExpanded] = useState(false)
  const shown = expanded ? group.providers : group.providers.slice(0, PREVIEW_SIZE)

  return <section aria-label={`Prestataires à ${group.district}, ${group.city}`} className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-blue-100 pb-3">
      <h3 className="flex items-center gap-2 text-lg font-bold text-slate-800"><MapPin size={20} className="text-blue-700"/>{group.district} <span className="text-sm font-medium text-slate-500">· {group.city}</span></h3>
      <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-800">{group.providers.length} prestataire{group.providers.length > 1 ? 's' : ''}</span>
    </div>
    <ProvidersGrid providers={shown}/>
    {group.providers.length > PREVIEW_SIZE && <button type="button" onClick={() => setExpanded((value) => !value)} aria-expanded={expanded} className="rounded-lg border border-blue-200 bg-white px-4 py-2 text-xs font-bold text-blue-700 hover:bg-blue-50">{expanded ? 'Voir moins' : `Voir les ${group.providers.length - PREVIEW_SIZE} autres prestataires de ${group.district}`}</button>}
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

  const filtered = useMemo(() => {
    const term = normalize(search)
    const result = mockProviders.filter((provider) => {
      const haystack = normalize([provider.name, provider.category, provider.description, ...provider.services].join(' '))
      return (!term || haystack.includes(term)) && (!filters.category || provider.categoryId === filters.category) && matchesProviderLocation(provider, location) && (!filters.availability || (filters.availability === 'maintenant' ? provider.available : !provider.available))
    })
    if (filters.sort === 'nom') result.sort((a, b) => a.name.localeCompare(b.name, 'fr'))
    if (filters.sort === 'evaluation') result.sort((a, b) => b.rating - a.rating)
    return result
  }, [search, location, filters.category, filters.availability, filters.sort])

  const groups = useMemo(() => {
    const byNeighborhood = new Map()
    filtered.forEach((provider) => {
      const key = `${provider.city}\u0000${provider.district}`
      if (!byNeighborhood.has(key)) byNeighborhood.set(key, { city: provider.city, district: provider.district, providers: [] })
      byNeighborhood.get(key).providers.push(provider)
    })
    return [...byNeighborhood.values()].sort((a, b) =>
      a.city.localeCompare(b.city, 'fr') || a.district.localeCompare(b.district, 'fr'),
    )
  }, [filtered])

  const totalPages = Math.max(1, Math.ceil(groups.length / PAGE_SIZE))
  const requestedPage = Number.parseInt(searchParams.get('page') || '1', 10)
  const page = Math.min(Math.max(Number.isNaN(requestedPage) ? 1 : requestedPage, 1), totalPages)
  const visibleGroups = groups.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const changePage = (nextPage) => { updateParam('page', String(nextPage)); window.requestAnimationFrame(() => listTop.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })) }
  const categoryName = mockCategories.find((item) => item.id === filters.category)?.name
  const activeFilters = [{ key: 'recherche', label: search && `Recherche : ${search}` }, { key: 'categorie', label: categoryName }, { key: 'localisation', label: location && `Lieu : ${location}` }, { key: 'disponibilite', label: filters.availability === 'maintenant' ? 'Disponible maintenant' : filters.availability === 'plus-tard' ? 'Disponible plus tard' : '' }].filter((item) => item.label)

  return <><ProvidersHero resultCount={filtered.length}/><section className="bg-[#f8f9ff] pb-14"><div className="mx-auto max-w-6xl px-4 lg:px-8"><div className="-translate-y-1 rounded-2xl bg-blue-50 p-4 shadow-sm ring-1 ring-blue-100"><ProviderSearchBar search={search} location={location} locationOptions={locationOptions} onSearchChange={(value)=>updateParam('recherche', value)} onLocationChange={(value)=>updateParam('localisation', value)}/><div className="mt-3"><ProviderFilters filters={filters} onChange={updateParam} onReset={reset}/></div><div className="mt-3"><ActiveFilterChips items={activeFilters} onRemove={(key)=>updateParam(key, '')} onReset={reset}/></div></div><div className="-mx-4 mt-4 overflow-x-auto bg-blue-50 px-4 py-4 lg:mx-0 lg:rounded-xl"><div className="flex min-w-max gap-2"><button type="button" onClick={()=>updateParam('categorie','')} className={`rounded-full px-4 py-2 text-xs font-bold ${!filters.category?'bg-blue-600 text-white':'bg-white text-slate-700'}`}>Tous les prestataires</button>{mockCategories.map((category)=><button type="button" key={category.id} onClick={()=>updateParam('categorie',category.id)} className={`rounded-full px-4 py-2 text-xs font-semibold ${filters.category===category.id?'bg-blue-600 text-white':'bg-white text-slate-700 hover:text-blue-700'}`}>{category.name}</button>)}</div></div><div ref={listTop} className="scroll-mt-24 pt-10"><div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end"><div><h2 className="text-2xl font-bold">Prestataires par quartier</h2><p className="mt-1 text-xs text-slate-500">Identité vérifiée, compétences validées et évaluations fictives.</p></div><p className="text-xs text-slate-500">{groups.length ? `${(page-1)*PAGE_SIZE+1}–${Math.min(page*PAGE_SIZE,groups.length)} quartiers sur ${groups.length} · ${filtered.length} prestataires` : '0 résultat'}</p></div>{visibleGroups.length?<div className="space-y-10">{visibleGroups.map((group)=><NeighborhoodGroup key={`${group.city}-${group.district}`} group={group}/>)}</div>:<div className="rounded-2xl bg-white p-5"><EmptyState message="Aucun prestataire ne correspond à ces critères."/><button type="button" onClick={reset} className="mx-auto mt-4 flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white"><SlidersHorizontal size={17}/>Réinitialiser les filtres</button></div>}<div className="mt-8 flex flex-col items-center justify-between gap-4 sm:flex-row"><p className="text-xs text-slate-500">Page {page} sur {totalPages}</p><Pagination page={page} totalPages={totalPages} onChange={changePage}/></div><aside className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl bg-blue-100 p-6 sm:flex-row sm:items-center"><div className="flex gap-4"><span className="grid size-12 shrink-0 place-items-center rounded-xl bg-blue-600 text-white"><Headphones/></span><p className="text-sm"><strong className="block">Vous ne trouvez pas votre quartier ou métier précis ?</strong><span className="text-xs text-slate-600">Modifiez les filtres ou consultez l’ensemble des prestataires locaux.</span></p></div><button type="button" onClick={reset} className="rounded-xl bg-white px-5 py-3 text-xs font-bold text-blue-700 shadow-sm">Voir tout l’annuaire</button></aside></div></div></section><UnlockExplanationSection/></>
}
export default ProvidersPage
