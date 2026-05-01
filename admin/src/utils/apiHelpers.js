export function normalizeList(payload) {
  if (!payload) return []
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload.listings)) return payload.listings
  const nested = payload?.data
  if (nested && Array.isArray(nested.listings)) return nested.listings
  if (Array.isArray(payload.data)) return payload.data
  if (Array.isArray(payload.items)) return payload.items
  return []
}
