/** Normalize list payloads from various backend shapes */
export function normalizeList(payload) {
  if (!payload) return []
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload.listings)) return payload.listings
  // apiResponse.success(res, { listings: [...] }) → { data: { listings } }
  const nested = payload?.data
  if (nested && Array.isArray(nested.listings)) return nested.listings
  if (nested && Array.isArray(nested.orders)) return nested.orders
  if (Array.isArray(payload.data)) return payload.data
  if (Array.isArray(payload.items)) return payload.items
  return []
}

export function normalizeNotifications(payload) {
  if (!payload) return []
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload.notifications)) return payload.notifications
  if (Array.isArray(payload.data)) return payload.data
  return []
}
