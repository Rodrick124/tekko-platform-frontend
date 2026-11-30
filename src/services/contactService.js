import api from './api.js'

export default { send: (message) => api.post('/contact-messages', message) }
