/** Uses Cameroon time, like the API's day filters. */
function formatDateTime(value) { return new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Douala' }).format(new Date(value)) }
export default formatDateTime
