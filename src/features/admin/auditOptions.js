import { FAILURE_REASONS, OPERATOR_STATUSES, PAYMENT_STATUSES } from './paymentOptions.js'
import { CHECK_STATUSES, CHECKS, PROVIDER_STATUSES } from './providerOptions.js'

export const ACTIONS = {
  'provider.create': 'Prestataire créé',
  'provider.update': 'Prestataire modifié',
  'provider.status': 'Statut du prestataire modifié',
  'provider.verification': 'Contrôles du prestataire modifiés',
  'provider.contact.view': 'Contact privé consulté',
  'provider.contact.update': 'Contact privé remplacé',
  'category.create': 'Catégorie créée',
  'category.update': 'Catégorie modifiée',
  'category.delete': 'Catégorie supprimée',
  'transaction.verify_requested': 'Vérification du paiement demandée',
  'transaction.review': 'Note ajoutée au paiement',
  'transaction.resolve_failed': 'Paiement clôturé comme échoué',
  'unlock.review': 'Note ajoutée au déblocage',
  'contact_message.status': 'Statut du message modifié',
}

export const ENTITY_TYPES = { provider: 'Prestataire', category: 'Catégorie', payment: 'Paiement', unlock: 'Déblocage', contact_message: 'Message' }

const FIELDS = {
  name: 'Nom',
  categoryId: 'Catégorie',
  city: 'Ville',
  district: 'Quartier',
  description: 'Description',
  services: 'Services',
  eta: 'Délai affiché',
  rating: 'Note sur 5',
  jobs: 'Interventions',
  available: 'Disponible',
  displayOrder: 'Ordre d’affichage',
  isActive: 'Active',
  status: 'Statut',
  operatorStatus: 'Statut chez l’opérateur',
  failureReason: 'Motif de l’échec',
  isOpen: 'Sans résultat définitif',
  needsReview: 'À vérifier',
  reviewNote: 'Note de suivi',
  whatsappPhone: 'Numéro WhatsApp',
  callPhone: 'Numéro d’appel',
  'contact.whatsappPhone': 'Numéro WhatsApp',
  'contact.callPhone': 'Numéro d’appel',
}
for (const { name, label } of CHECKS) {
  FIELDS[`verification.${name}.status`] = label
  FIELDS[`verification.${name}.note`] = `Note interne (${label.toLowerCase()})`
}

const STATUSES = {
  provider: PROVIDER_STATUSES,
  payment: PAYMENT_STATUSES,
  contact_message: { new: 'Nouveau', in_progress: 'En cours', resolved: 'Traité' },
}

export const getFieldLabel = (field) => FIELDS[field] ?? field

function getValueLabels(field, entityType) {
  if (field === 'status') return STATUSES[entityType]
  if (field === 'operatorStatus') return OPERATOR_STATUSES
  if (field === 'failureReason') return FAILURE_REASONS
  return field.startsWith('verification.') ? CHECK_STATUSES : undefined
}

export function formatValue(value, field, entityType) {
  if (value === null || value === undefined) return 'Vide'
  if (typeof value === 'boolean') return value ? 'Oui' : 'Non'
  return getValueLabels(field, entityType)?.[value] ?? String(value)
}
