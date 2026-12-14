/** `rate` goes from 0 to 1. It is null when there is nothing to measure. */
function formatPercent(rate) { return rate === null ? '–' : new Intl.NumberFormat('fr-FR', { style: 'percent', maximumFractionDigits: 1 }).format(rate) }
export default formatPercent
