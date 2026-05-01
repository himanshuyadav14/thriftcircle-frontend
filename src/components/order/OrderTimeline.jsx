import { formatDateShort } from '../../utils/formatDate'

export default function OrderTimeline({ events = [] }) {
  if (!events.length) {
    return (
      <p className="text-sm text-text-muted">No status updates yet.</p>
    )
  }

  const timeOf = (ev) =>
    ev.at ?? ev.createdAt ?? ev.created_at ?? ev.updated_at ?? ev.updatedAt

  const sorted = [...events].sort(
    (a, b) => new Date(timeOf(a) || 0) - new Date(timeOf(b) || 0)
  )

  return (
    <ol className="relative border-l border-border pl-6">
      {sorted.map((ev, i) => {
        const statusBit = ev.status || ev.label
        const label = statusBit ? String(statusBit).replace(/_/g, ' ') : 'Update'
        const title = label.charAt(0).toUpperCase() + label.slice(1)
        const sub = ev.message && ev.message !== statusBit ? ev.message : null
        const at = timeOf(ev)
        return (
          <li key={ev.id ?? i} className="mb-6 ml-1">
            <span className="absolute -left-[9px] mt-1.5 h-4 w-4 rounded-full border border-border bg-primary" />
            <p className="text-sm font-medium capitalize text-text-primary">{title}</p>
            {sub && <p className="mt-0.5 text-xs text-text-secondary">{sub}</p>}
            <p className="text-xs text-text-muted">{formatDateShort(at)}</p>
          </li>
        )
      })}
    </ol>
  )
}
