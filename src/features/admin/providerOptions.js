export const PROVIDER_STATUSES = {
  draft: 'Brouillon',
  published: 'Publié',
  suspended: 'Suspendu',
  archived: 'Archivé',
}

// The API refuses to publish a provider unless every required check has passed.
export const CHECKS = [
  { name: 'identity', label: 'Identité', required: true },
  { name: 'workshop', label: 'Atelier', required: true },
  { name: 'skills', label: 'Compétences', required: true },
  { name: 'reputation', label: 'Réputation', required: false },
]

export const CHECK_STATUSES = { pending: 'En attente', passed: 'Validé', failed: 'Refusé' }
