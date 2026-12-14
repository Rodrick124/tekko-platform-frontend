import formatDateTime from '../../../utils/formatDateTime.js'
import { REVIEW_REASONS } from '../paymentOptions.js'

/** The API adds each note on a new line, after its date: "[2026-01-31T10:00:00.000Z] text". */
function parseNotes(reviewNote) {
  const [, ...parts] = reviewNote.split(/^\[(\d{4}-\d{2}-\d{2}T[\d:.]+Z)\] /m)
  return Array.from({ length: parts.length / 2 }, (_, index) => ({ date: parts[index * 2], text: parts[index * 2 + 1].trim() }))
}

/** Explains why a payment or an unlock was flagged, and shows its earlier notes. */
function ReviewDetails({ item }) {
  const reasons = item.reviewReason?.split(',') ?? []
  const notes = parseNotes(item.reviewNote)
  return <>
    {reasons.length > 0 && <ul className="space-y-2">{reasons.map((reason) => <li key={reason} className={`rounded-xl p-4 text-sm ${item.needsReview ? 'bg-amber-50 text-amber-950' : 'bg-slate-50'}`}><strong className="block">{REVIEW_REASONS[reason]?.label ?? reason}</strong>{REVIEW_REASONS[reason]?.advice}</li>)}</ul>}
    {notes.length > 0 && <div className={reasons.length ? 'mt-5' : ''}><h3 className="text-sm font-bold">Notes</h3><ol className="mt-2 space-y-3">{notes.map(({ date, text }, index) => <li key={index} className="border-l-2 border-slate-200 pl-3 text-sm"><time dateTime={date} className="text-xs text-slate-600">{formatDateTime(date)}</time><p className="whitespace-pre-line wrap-anywhere">{text}</p></li>)}</ol></div>}
    {!reasons.length && !notes.length && <p className="text-sm text-slate-600">Aucun signalement ni note.</p>}
  </>
}
export default ReviewDetails
