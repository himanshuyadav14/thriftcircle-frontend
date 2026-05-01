/** Human labels for listing.condition API values */
export function formatCondition(condition) {
  const map = {
    like_new: 'Like new',
    good: 'Good',
    fair: 'Fair',
  }
  return map[condition] || condition || '—'
}
