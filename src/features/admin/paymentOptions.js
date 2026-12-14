export const METHODS = { mtn: 'MTN Mobile Money', orange: 'Orange Money' }

export const PAYMENT_STATUSES = {
  initializing: 'En préparation',
  pending: 'En attente',
  confirmed: 'Confirmé',
  failed: 'Échoué',
  cancelled: 'Annulé',
}

export const FAILURE_REASONS = { refused: 'Refusé par le client ou l’opérateur', expired: 'Délai d’autorisation dépassé', error: 'Erreur' }

export const OPERATOR_STATUSES = {
  not_sent: 'Demande non envoyée',
  unknown: 'Inconnu',
  pending: 'En attente',
  successful: 'Réussi',
  failed: 'Échoué',
}

export const EVENT_SOURCES = { api: 'Site', webhook: 'Notification de l’opérateur', worker: 'Vérification automatique', admin: 'Administrateur' }

export const EVENT_TYPES = {
  created: 'Paiement créé',
  send_claimed: 'Envoi de la demande à l’opérateur',
  request_accepted: 'Demande acceptée par l’opérateur',
  request_rejected: 'Demande rejetée par l’opérateur',
  request_unknown: 'Réponse de l’opérateur inconnue',
  operator_pending: 'En attente chez l’opérateur',
  operator_failed: 'Échec chez l’opérateur',
  operator_not_found: 'Paiement introuvable chez l’opérateur',
  confirmed: 'Paiement confirmé et accès accordé',
  cancelled: 'Annulé par le client',
  authorization_expired: 'Délai d’autorisation dépassé',
  check_requested: 'Vérification demandée',
  review_required: 'Signalé pour vérification',
  closed_unsent: 'Clôturé avant l’envoi',
  resolved_failed: 'Clôturé comme échoué',
}

/** From the review steps in the API's README. */
export const REVIEW_REASONS = {
  unresolved_24h: { label: 'Sans résultat depuis plus de 24 heures', advice: 'Demandez le résultat définitif à l’opérateur.' },
  missing_operator_reference: { label: 'Référence de l’opérateur manquante', advice: 'Cherchez le paiement chez l’opérateur avec la référence Tekko, le montant et l’heure.' },
  operator_not_found: { label: 'Introuvable chez l’opérateur', advice: 'Cela ne prouve pas que le client n’a pas été débité. Confirmez-le auprès de l’opérateur.' },
  operator_mismatch: { label: 'Les informations de l’opérateur ne correspondent pas', advice: 'Traitez ce cas comme un incident de sécurité.' },
  operator_id_reused: { label: 'Identifiant de l’opérateur déjà utilisé', advice: 'Vérifiez les identifiants de l’opérateur avant de clôturer le paiement.' },
  operator_reference_changed: { label: 'Référence de l’opérateur modifiée', advice: 'Vérifiez les identifiants de l’opérateur avant de clôturer le paiement.' },
  possible_refund: { label: 'Remboursement possible', advice: 'Le client avait déjà accès à ce contact quand le paiement a réussi.' },
  provider_unavailable: { label: 'Prestataire indisponible', advice: 'Le profil n’est pas publié, donc le contact est masqué. Vérifiez si un remboursement est dû.' },
}
