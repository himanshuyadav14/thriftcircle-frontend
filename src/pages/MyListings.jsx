import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Trash2, Zap } from 'lucide-react'
import { deleteListing } from '../api/listing.api'
import { getMyListings } from '../api/user.api'
import { normalizeList } from '../utils/apiHelpers'
import { LISTING_STATUS_TABS } from '../utils/constants'
import { formatPrice } from '../utils/formatPrice'
import Button from '../components/common/Button'
import Loader from '../components/common/Loader'
import BoostModal from '../components/listing/BoostModal'
import { useToast } from '../hooks/useToast'
import { PLACEHOLDER_IMAGE } from '../utils/constants'
import { getListingThumbnailUrl } from '../utils/listingImages'

function statusBadge(status) {
  const s = (status || '').toLowerCase()
  if (s === 'published') return 'bg-green-100 text-green-800'
  if (s === 'under_review' || s === 'pending') return 'bg-amber-100 text-amber-800'
  if (s === 'rejected') return 'bg-red-100 text-red-800'
  if (s === 'sold') return 'bg-gray-100 text-text-secondary'
  return 'bg-gray-100 text-text-secondary'
}

export default function MyListings() {
  const { showToast } = useToast()
  const [tab, setTab] = useState('')
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)
  const [boostId, setBoostId] = useState(null)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setLoading(true)
      try {
        const data = await getMyListings({
          status: tab || undefined,
        })
        if (!cancelled) setListings(normalizeList(data))
      } catch (e) {
        console.log(e)
        if (!cancelled) setListings([])
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [tab])

  const onDelete = async (id) => {
    if (!window.confirm('Delete this listing?')) return
    try {
      await deleteListing(id)
      showToast({ message: 'Deleted', type: 'success' })
      const data = await getMyListings({ status: tab || undefined })
      setListings(normalizeList(data))
    } catch (e) {
      console.log(e)
      showToast({ message: 'Delete failed', type: 'error' })
    }
  }

  const boostListing = listings.find((l) => (l.id ?? l._id) === boostId)

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-text-primary">My listings</h1>
      <div className="mt-6 flex flex-wrap gap-2 border-b border-border pb-4">
        {LISTING_STATUS_TABS.map((t) => (
          <button
            key={t.key || 'all'}
            type="button"
            onClick={() => setTab(t.key)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium ${
              tab === t.key
                ? 'bg-primary text-white'
                : 'bg-white text-text-secondary ring-1 ring-border hover:ring-primary'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <Loader />
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((l) => {
            const id = l.id ?? l._id
            const img =
              getListingThumbnailUrl(l) ||
              l.thumbnail_url ||
              PLACEHOLDER_IMAGE
            const st = (l.status || 'draft').toLowerCase()
            return (
              <div
                key={id}
                className="overflow-hidden rounded-xl border border-border bg-white shadow-sm transition-shadow hover:shadow-md"
              >
                <Link to={`/listings/${id}`}>
                  <img src={img} alt="" className="aspect-[4/3] w-full object-cover" onError={(e) => { e.target.src = PLACEHOLDER_IMAGE }} />
                </Link>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <Link to={`/listings/${id}`} className="font-medium text-text-primary hover:text-primary line-clamp-2">{l.title}</Link>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${statusBadge(st)}`}>{st}</span>
                  </div>
                  <p className="mt-1 font-bold text-text-primary">{formatPrice(l.price)}</p>
                  {st === 'rejected' && l.rejection_reason && (
                    <p className="mt-2 text-xs text-red-600">{l.rejection_reason}</p>
                  )}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {st === 'published' && (
                      <Button type="button" className="gap-1 text-xs" onClick={() => setBoostId(id)}>
                        <Zap className="h-3 w-3" /> Boost
                      </Button>
                    )}
                    {(st === 'rejected' || st === 'draft') && (
                      <Link to={`/edit-listing/${id}`}>
                        <Button variant="outline" className="text-xs">Edit</Button>
                      </Link>
                    )}
                    <Button variant="ghost" className="gap-1 text-xs text-red-600" onClick={() => onDelete(id)}>
                      <Trash2 className="h-3 w-3" /> Delete
                    </Button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {!loading && listings.length === 0 && (
        <p className="mt-8 text-center text-text-muted">No listings in this tab.</p>
      )}

      {boostId && (
        <BoostModal
          listingId={boostId}
          listingTitle={boostListing?.title}
          onClose={() => setBoostId(null)}
          onSuccess={async () => {
            const data = await getMyListings({ status: tab || undefined })
            setListings(normalizeList(data))
          }}
        />
      )}
    </div>
  )
}
