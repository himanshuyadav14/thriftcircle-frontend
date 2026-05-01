export default function Input({
  label,
  id,
  error,
  className = '',
  ...rest
}) {
  const inputId = id || rest.name

  return (
    <label className={`block text-sm font-medium text-text-primary ${className}`}>
      {label && (
        <span className="mb-1.5 block text-text-secondary">{label}</span>
      )}
      <input
        id={inputId}
        className={
          'w-full rounded-lg border border-border bg-surface px-4 py-2.5 text-text-primary shadow-sm ' +
          'focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary ' +
          (error ? 'border-red-400' : '')
        }
        {...rest}
      />
      {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
    </label>
  )
}
