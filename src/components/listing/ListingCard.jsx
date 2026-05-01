import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { Heart } from 'lucide-react'
import { toggleWishlist } from '../../store/slices/listingSlice'
import { formatPrice } from '../../utils/formatPrice'
import { formatListingCondition, PLACEHOLDER_IMAGE } from '../../utils/constants'
import { getListingThumbnailUrl } from '../../utils/listingImages'
import Badge from '../common/Badge'

export default function ListingCard({ listing, showFeatured }) {
  const dispatch = useDispatch()
  const wishlist = useSelector((state) => state.listings.wishlist)
  const id = listing.id ?? listing._id
  const thumb =
    getListingThumbnailUrl(listing) || listing.thumbnail_url || PLACEHOLDER_IMAGE
  const isWishlisted = wishlist.includes(id)
  const boosted = listing.boosted || listing.is_boosted || listing.featured

  const onHeart = (e) => {
    e.preventDefault()
    e.stopPropagation()
    dispatch(toggleWishlist(id))
  }

  return (
    <Link
      to={`/listings/${id}`}
      className="group relative block overflow-hidden rounded-xl border border-border bg-white shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-primary-light">
        <img
          src={thumb}
          alt=""
          className="h-full w-full object-cover transition-transform group-hover:scale-[1.02]"
          onError={(e) => {
            e.target.src = PLACEHOLDER_IMAGE
          }}
        />
        {showFeatured && boosted && (
          <span className="absolute left-2 top-2">
            <Badge>Featured</Badge>
          </span>
        )}
        <button
          type="button"
          onClick={onHeart}
          className="absolute right-2 top-2 rounded-full bg-white/90 p-2 shadow-sm hover:bg-white"
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Heart
            className={`h-4 w-4 ${isWishlisted ? 'fill-primary text-primary' : 'text-text-secondary'}`}
          />
        </button>
      </div>
      <div className="p-3">
        <p className="line-clamp-2 text-sm font-medium text-text-primary">
          {listing.title}
        </p>
        <p className="mt-1 text-base font-bold text-text-primary">
          {formatPrice(listing.price)}
        </p>
        {listing.condition && (
          <p className="mt-0.5 text-xs text-text-muted">{formatListingCondition(listing.condition)}</p>
        )}
      </div>
    </Link>
  )
}
