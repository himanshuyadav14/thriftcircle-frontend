import { Link } from 'react-router-dom'
import { ORDER_STATUS_COLORS } from '../../utils/constants'
import { formatPrice } from '../../utils/formatPrice'
import { getListingThumbnailUrl } from '../../utils/listingImages'

export default function OrderCard({ order }) {
  const id = order.id ?? order._id
  const status = (order.status || 'pending').toLowerCase()
  const pill =
    ORDER_STATUS_COLORS[status] ||
    'bg-gray-100 text-text-secondary'
  const listing = order.listing || {}
  const title = listing.title || 'Order item'

  return (
    <Link
      to={`/orders/${id}`}
      className="flex gap-4 rounded-xl border border-border bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-primary-light">
        <img
          src={
            getListingThumbnailUrl(listing) ||
            listing.thumbnail_url ||
            ''
          }
          alt=""
          className="h-full w-full object-cover"
        />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-text-primary">{title}</p>
        <p className="mt-1 text-sm text-text-secondary">
          {formatPrice(order.total_amount ?? order.amount ?? listing.price)}
        </p>
        <div className="mt-2">
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${pill}`}>
            {status}
          </span>
        </div>
      </div>
    </Link>
  )
}
