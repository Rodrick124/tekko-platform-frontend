import api from './api.js'

const AVAILABILITY = { maintenant: 'now', 'plus-tard': 'later' }
const SORT = { pertinence: 'relevance', nom: 'name', evaluation: 'rating' }

/** Converts the French page URL to API parameters. */
export function toProviderParams(searchParams) {
  return {
    search: searchParams.get('recherche') || searchParams.get('service') || undefined,
    category: searchParams.get('categorie') || undefined,
    location: searchParams.get('localisation') || undefined,
    availability: AVAILABILITY[searchParams.get('disponibilite')],
    sort: SORT[searchParams.get('tri')] ?? 'relevance',
  }
}

/** Loads every provider in one neighbourhood, page by page. */
export async function loadGroup(filters, { city, district }, signal) {
  const providers = new Map()
  for (let page = 1, totalPages = 1; page <= totalPages; page += 1) {
    const params = { ...filters, city, district, page, limit: 50 }
    const { data, meta } = await api.get('/providers', { params, signal })
    data.forEach((provider) => providers.set(provider.id, provider))
    totalPages = meta.totalPages
  }
  return { data: [...providers.values()] }
}

export default {
  list: (params, signal) => api.get('/providers', { params, signal }),
  listGrouped: (params, signal) => api.get('/providers/grouped', { params, signal }),
  getLocations: (signal) => api.get('/providers/locations', { signal }),
  getCategories: (signal) => api.get('/categories', { signal }),
  getById: (id, signal) => api.get(`/providers/${encodeURIComponent(id)}`, { signal }),
  getStats: (signal) => api.get('/stats', { signal }),
}
