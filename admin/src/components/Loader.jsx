export default function Loader({ className = '' }) {
  return (
    <div
      className={`flex items-center justify-center py-10 ${className}`}
      role="status"
      aria-label="Loading"
    >
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-border border-t-primary" />
    </div>
  )
}
