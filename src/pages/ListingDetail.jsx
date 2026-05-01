import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { Heart, MessageCircle, Star } from 'lucide-react'
import { toggleWishlist } from '../store/slices/listingSlice'
import { getListingById } from '../api/listing.api'
import { openAuthModal } from '../store/slices/authModalSlice'
import { formatPrice } from '../utils/formatPrice'
import { formatListingCondition } from '../utils/constants'
import ListingImages from '../components/listing/ListingImages'
import Button from '../components/common/Button'
import Badge from '../components/common/Badge'
import Avatar from '../components/common/Avatar'
import Loader from '../components/common/Loader'

export default function ListingDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { isLoggedIn } = useSelector((state) => state.auth)
  const wishlist = useSelector((state) => state.listings.wishlist)
  const [listing, setListing] = useState(null)
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('desc')

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setLoading(true)
      try {
        const data = await getListingById(id)
        const envelope = data?.data !== undefined ? data.data : data
        const l = envelope?.listing ?? envelope
        if (!cancelled) setListing(l ?? null)
        // TODO: Similar listings — re-enable getSimilarListings + grid below (was /listings/:id/similar)
      } catch (e) {
        console.log(e)
        if (!cancelled) setListing(null)
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [id])

  if (loading || !listing) {
    return listing === null && !loading ? (
      <div className="px-4 py-16 text-center text-text-secondary">Listing not found.</div>
    ) : (
      <Loader />
    )
  }

  const lid = listing.id ?? listing._id
  const imgs = listing.images || listing.image_urls || []
  const seller = listing.seller || listing.user || {}
  const onWish = () => dispatch(toggleWishlist(lid))
  const wishlisted = wishlist.includes(lid)

  const buy = () => {
    if (!isLoggedIn) {
      dispatch(
        openAuthModal({
          mode: 'login',
          redirectTo: `/checkout/${lid}`,
        }),
      )
      return
    }
    navigate(`/checkout/${lid}`)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-2">
        <ListingImages images={imgs} />
        <div>
          <h1 className="text-2xl font-bold text-text-primary">{listing.title}</h1>
          <div className="mt-3 flex flex-wrap items-baseline gap-2">
            <span className="text-3xl font-bold text-text-primary">{formatPrice(listing.price)}</span>
            {listing.original_price && (
              <span className="text-lg text-text-muted line-through">{formatPrice(listing.original_price)}</span>
            )}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {listing.condition && (
              <Badge>{formatListingCondition(listing.condition)}</Badge>
            )}
            {listing.size && <Badge>{listing.size}</Badge>}
          </div>

          <div className="mt-6 rounded-xl border border-border bg-white p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <Avatar src={seller.avatar_url || seller.avatar} alt="" />
              <div className="min-w-0 flex-1">
                <p className="font-medium text-text-primary">{seller.full_name || seller.username}</p>
                <p className="text-sm text-text-muted">@{seller.username}</p>
                <div className="mt-1 flex items-center gap-2 text-sm text-text-secondary">
                  <Star className="h-4 w-4 fill-primary text-primary" />
                  <span>{seller.rating ?? '—'}</span>
                  <span>·</span>
                  <span>{seller.sales_count ?? 0} sales</span>
                </div>
              </div>
              {seller.username && (
                <Link to={`/profile/${seller.username}`} className="text-sm font-medium text-primary hover:underline">
                  View Profile
                </Link>
              )}
            </div>
          </div>

          <Button className="mt-6 w-full" onClick={buy}>Buy Now</Button>
          <div className="mt-3 flex gap-2">
            <Button variant="outline" className="flex-1 gap-2" onClick={onWish}>
              <Heart className={`h-4 w-4 ${wishlisted ? 'fill-primary text-primary' : ''}`} />
              Wishlist
            </Button>
            <Link to="/chat" className="flex-1">
              <Button variant="outline" className="w-full gap-2">
                <MessageCircle className="h-4 w-4" />
                Chat
              </Button>
            </Link>
          </div>

          <div className="mt-8 border-b border-border">
            <div className="flex gap-4">
              <button type="button" className={`border-b-2 pb-2 text-sm font-medium ${tab === 'desc' ? 'border-primary text-primary' : 'border-transparent text-text-muted'}`} onClick={() => setTab('desc')}>Description</button>
              <button type="button" className={`border-b-2 pb-2 text-sm font-medium ${tab === 'reviews' ? 'border-primary text-primary' : 'border-transparent text-text-muted'}`} onClick={() => setTab('reviews')}>Seller Reviews</button>
            </div>
          </div>
          <div className="py-4 text-sm text-text-secondary">
            {tab === 'desc' && <p className="whitespace-pre-wrap">{listing.description || 'No description.'}</p>}
            {tab === 'reviews' && (
              <ul className="space-y-3">
                {(seller.reviews || []).length === 0 && <li className="text-text-muted">No reviews yet.</li>}
                {(seller.reviews || []).map((r, i) => (
                  <li key={i} className="rounded-lg border border-border bg-white p-3">{r.comment || r.text}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/*
        TODO: Similar listings section — uncomment when ready; restore getSimilarListings import,
        normalizeList, ListingGrid, similar state, and API call in useEffect above.
        <section className="mt-12">
          <h2 className="mb-4 text-lg font-semibold">Similar listings</h2>
          <ListingGrid listings={similar} loading={false} />
        </section>
      */}
    </div>
  )
}
