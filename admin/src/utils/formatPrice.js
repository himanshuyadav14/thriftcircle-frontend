export function formatPrice(amount) {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
    return '—'
  }
  const n = Number(amount)
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n)
}
