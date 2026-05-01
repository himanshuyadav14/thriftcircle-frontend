export default function EmptyState({ title, message, action }) {
  return (
    <div className="rounded-xl border border-border bg-white px-6 py-12 text-center shadow-sm">
      <h3 className="text-lg font-semibold text-text-primary">{title}</h3>
      {message && (
        <p className="mt-2 text-sm text-text-secondary">{message}</p>
      )}
      {action && <div className="mt-6 flex justify-center">{action}</div>}
    </div>
  )
}
