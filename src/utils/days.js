import formatDate from './formatDate.js'

/** Days are YYYY-MM-DD strings in Cameroon time, like in the API. */
const toDay = (date) => date.toISOString().slice(0, 10)
// Midday keeps the same date in every time zone.
const atMidday = (day) => new Date(`${day}T12:00:00Z`)

export const isDay = (value) => /^20\d{2}-\d{2}-\d{2}$/.test(value ?? '') && !Number.isNaN(atMidday(value).getTime())

export const getToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Douala', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())

export function addDays(day, count) {
  const date = atMidday(day)
  date.setUTCDate(date.getUTCDate() + count)
  return toDay(date)
}

/** Includes both days. */
export const countDays = (from, to) => Math.round((atMidday(to) - atMidday(from)) / 86_400_000) + 1

/** The last `days` days, ending today. */
export function getLastDays(days) {
  const to = getToday()
  return { from: addDays(to, 1 - days), to }
}

export const formatDay = (day) => formatDate(`${day}T12:00:00`)
