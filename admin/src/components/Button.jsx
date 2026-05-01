export default function Button({
  children,
  type = 'button',
  variant = 'primary',
  className = '',
  disabled,
  ...rest
}) {
  const base =
    'inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-medium transition-shadow disabled:opacity-50 disabled:pointer-events-none'

  const variants = {
    primary:
      'bg-primary text-white hover:bg-primary-hover shadow-sm hover:shadow-md',
    outline:
      'border border-primary text-primary bg-transparent hover:bg-primary-light',
    ghost: 'text-text-secondary hover:bg-primary-light',
  }

  return (
    <button
      type={type}
      disabled={disabled}
      className={`${base} ${variants[variant] || variants.primary} ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}
