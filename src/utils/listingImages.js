/**
 * Backend often returns `images: [{ image_url, is_primary, order_index }, ...]`.
 * Normalize to HTTPS URL strings sorted by primary + order.
 */
export function listingImageUrls(images) {
  if (!Array.isArray(images) || images.length === 0) return []

  const mapped = images
    .map((item, idx) => {
      if (typeof item === 'string') {
        return {
          url: item,
          order: idx,
          primary: idx === 0,
        }
      }
      const url =
        item?.image_url || item?.url || item?.src || item?.secure_url
      if (!url) return null
      const order =
        typeof item.order_index === 'number' ? item.order_index : idx
      const primary = Boolean(item.is_primary)
      return { url, order, primary }
    })
    .filter(Boolean)

  mapped.sort((a, b) => {
    if (a.primary !== b.primary) return a.primary ? -1 : 1
    return a.order - b.order
  })

  return mapped.map((x) => x.url)
}

export function getListingThumbnailUrl(listing) {
  if (!listing) return null
  const urls = listingImageUrls(listing.images || listing.image_urls)
  if (urls.length) return urls[0]
  if (listing.thumbnail_url) return listing.thumbnail_url
  return null
}

export function getListingGalleryUrls(listing) {
  if (!listing) return []
  const urls = listingImageUrls(listing.images || listing.image_urls)
  return urls.length ? urls : []
}
