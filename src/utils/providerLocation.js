const normalizeLocation = (value = '') => value
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, ' ')
  .trim()

export function matchesProviderLocation(provider, query) {
  const words = normalizeLocation(query).split(' ').filter(Boolean)
  if (!words.length) return true
  const location = normalizeLocation(`${provider.city} ${provider.district}`)
  return words.every((word) => location.includes(word))
}

export function getProviderLocationOptions(providers) {
  const places = new Set()
  providers.forEach(({ city, district }) => {
    places.add(city)
    places.add(`${district}, ${city}`)
  })
  return [...places].sort((a, b) => a.localeCompare(b, 'fr'))
}
