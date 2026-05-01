import { PLACEHOLDER_IMAGE } from '../../utils/constants'

export default function Avatar({ src, alt = '', size = 'md', className = '' }) {
  const sizes = {
    sm: 'h-8 w-8',
    md: 'h-10 w-10',
    lg: 'h-14 w-14',
    xl: 'h-20 w-20',
  }

  return (
    <img
      src={src || PLACEHOLDER_IMAGE}
      alt={alt}
      className={`${sizes[size] || sizes.md} rounded-full object-cover ring-2 ring-border ${className}`}
      onError={(e) => {
        e.target.src = PLACEHOLDER_IMAGE
      }}
    />
  )
}
