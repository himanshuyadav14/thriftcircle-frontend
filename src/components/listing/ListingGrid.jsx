import ListingCard from './ListingCard'
import EmptyState from '../common/EmptyState'

function SkeletonCard() {
  return (
    <div className="animate-pulse rounded-xl border border-border bg-white shadow-sm">
      <div className="aspect-[4/5] rounded-t-xl bg-border" />
      <div className="space-y-2 p-3">
        <div className="h-4 w-3/4 rounded bg-border" />
        <div className="h-4 w-1/2 rounded bg-border" />
      </div>
    </div>
  )
}

export default function ListingGrid({ listings, loading, emptyTitle, showFeatured }) {
  if (loading && (!listings || listings.length === 0)) {
    return (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    )
  }

  if (!listings || listings.length === 0) {
    return (
      <EmptyState
        title={emptyTitle || 'Nothing here yet'}
        message="Try changing filters or search."
      />
    )
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {listings.map((listing) => (
        <ListingCard
          key={listing.id ?? listing._id}
          listing={listing}
          showFeatured={showFeatured}
        />
      ))}
    </div>
  )
}
