import { MapPin, Search } from 'lucide-react'
function ProviderSearchBar({ search, location, locationOptions, onSearchChange, onLocationChange }) {
  return <div className="grid gap-2 md:grid-cols-[1.5fr_1fr]">
    <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4">
      <Search size={18} className="shrink-0 text-blue-700"/>
      <span className="sr-only">Rechercher un prestataire</span>
      <input type="search" value={search} onChange={(event) => onSearchChange(event.target.value)} className="min-w-0 flex-1 py-3 text-sm outline-none" placeholder="Métier, nom ou compétence…"/>
    </label>
    <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4">
      <MapPin size={18} className="shrink-0 text-emerald-700"/>
      <span className="sr-only">Rechercher par ville ou quartier</span>
      <input type="search" list="provider-locations" value={location} onChange={(event) => onLocationChange(event.target.value)} className="min-w-0 flex-1 py-3 text-sm outline-none" placeholder="Quartier ou ville : Akwa, Douala"/>
      <datalist id="provider-locations">{locationOptions.map((place) => <option key={place} value={place}/>)}</datalist>
    </label>
  </div>
}
export default ProviderSearchBar
