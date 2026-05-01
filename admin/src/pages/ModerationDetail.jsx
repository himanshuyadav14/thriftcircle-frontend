import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  approveListingAdmin,
  getListingById,
  rejectListingAdmin,
} from '../api/listing.api'
import ModerationStepper from '../components/ModerationStepper'
import Button from '../components/Button'
import Loader from '../components/Loader'
import { PLACEHOLDER_IMAGE } from '../utils/constants'
import { formatCondition } from '../utils/listingLabels'
import { formatDateShort } from '../utils/formatDate'
import { formatPrice } from '../utils/formatPrice'
import { getListingGalleryUrls } from '../utils/listingImages'

export default function ModerationDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [listing, setListing] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [rejectOpen, setRejectOpen] = useState(false)
  const [rejectReason, setRejectReason] = useState(
    'Does not meet marketplace guidelines.',
  )

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setLoading(true)
      setError('')
      try {
        const l = await getListingById(id)
        if (!cancelled) setListing(l)
      } catch (e) {
        console.error(e)
        if (!cancelled) setError('Could not load listing.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [id])

  const catName =
    typeof listing?.category === 'string'
      ? listing.category
      : listing?.Category?.name || listing?.category?.name || '—'

  const seller = listing?.seller
  const createdAt = listing?.createdAt ?? listing?.created_at
  const updatedAt = listing?.updatedAt ?? listing?.updated_at

  const onApprove = async () => {
    if (!listing || busy) return
    setBusy(true)
    try {
      await approveListingAdmin(listing.id)
      navigate('/moderation?flash=approved', { replace: true })
    } catch (e) {
      console.error(e)
      setError(e.response?.data?.message || 'Approve failed')
    } finally {
      setBusy(false)
    }
  }

  const onReject = async () => {
    if (!listing || busy) return
    setBusy(true)
    try {
      await rejectListingAdmin(listing.id, { reason: rejectReason.trim() })
      navigate('/moderation?flash=rejected', { replace: true })
    } catch (e) {
      console.error(e)
      setError(e.response?.data?.message || 'Reject failed')
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <Loader />

  if (error && !listing) {
    return (
      <div className="rounded-xl border border-border bg-white p-8 text-center shadow-sm">
        <p className="text-text-secondary">{error}</p>
        <Link
          to="/moderation"
          className="mt-4 inline-block text-sm font-medium text-primary hover:underline"
        >
          ← Back to queue
        </Link>
      </div>
    )
  }

  if (!listing) return null

  if (listing.status !== 'under_review') {
    return (
      <div className="rounded-xl border border-border bg-white p-8 shadow-sm">
        <p className="text-text-secondary">
          This listing is not in the review queue (status:{' '}
          <strong>{listing.status}</strong>).
        </p>
        <Link
          to="/moderation"
          className="mt-4 inline-block text-sm font-medium text-primary hover:underline"
        >
          ← Back to queue
        </Link>
      </div>
    )
  }

  const images = getListingGalleryUrls(listing)
  const displayImages = images.length ? images : [PLACEHOLDER_IMAGE]

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            to="/moderation"
            className="text-sm font-medium text-primary hover:underline"
          >
            ← Moderation queue
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-text-primary">
            {listing.title}
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            ID {listing.id} · {catName}
          </p>
        </div>
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <ModerationStepper phase="in_review" />

      {/* Images */}
      <section className="rounded-xl border border-border bg-white p-6 shadow-sm">
        <h2 className="text-sm font-semibold text-text-secondary">Photos</h2>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {displayImages.map((src, idx) => (
            <button
              type="button"
              key={`${src}-${idx}`}
              className="overflow-hidden rounded-lg border border-border bg-background"
              onClick={() => window.open(src, '_blank', 'noopener,noreferrer')}
            >
              <img
                src={src}
                alt=""
                className="aspect-square w-full object-cover hover:opacity-90"
                onError={(e) => {
                  e.target.src = PLACEHOLDER_IMAGE
                }}
              />
            </button>
          ))}
        </div>
        <p className="mt-3 text-xs text-text-muted">
          Tap an image to open full size.
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Details */}
        <section className="rounded-xl border border-border bg-white p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-text-secondary">
            Listing details
          </h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-4 border-b border-border pb-2">
              <dt className="text-text-muted">Price</dt>
              <dd className="font-medium">
                {formatPrice(listing.price)}
                {listing.original_price != null &&
                  Number(listing.original_price) > 0 && (
                    <span className="ml-2 text-text-muted line-through">
                      {formatPrice(listing.original_price)}
                    </span>
                  )}
              </dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-border pb-2">
              <dt className="text-text-muted">Size</dt>
              <dd className="font-medium">{listing.size ?? '—'}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-border pb-2">
              <dt className="text-text-muted">Condition</dt>
              <dd className="font-medium">
                {formatCondition(listing.condition)}
              </dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-border pb-2">
              <dt className="text-text-muted">Brand</dt>
              <dd className="font-medium">{listing.brand || '—'}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-border pb-2">
              <dt className="text-text-muted">City / State</dt>
              <dd className="font-medium">
                {[listing.city, listing.state].filter(Boolean).join(', ') ||
                  '—'}
              </dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-border pb-2">
              <dt className="text-text-muted">Submitted</dt>
              <dd className="font-medium">{formatDateShort(createdAt)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-text-muted">Updated</dt>
              <dd className="font-medium">{formatDateShort(updatedAt)}</dd>
            </div>
          </dl>
          <div className="mt-6">
            <h3 className="text-xs font-semibold uppercase text-text-muted">
              Description
            </h3>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-text-primary">
              {listing.description || '—'}
            </p>
          </div>
        </section>

        {/* Seller */}
        <section className="rounded-xl border border-border bg-white p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-text-secondary">Seller</h2>
          {seller ? (
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-text-muted">Username</dt>
                <dd className="font-medium">{seller.username}</dd>
              </div>
              <div>
                <dt className="text-text-muted">Name</dt>
                <dd className="font-medium">{seller.full_name || '—'}</dd>
              </div>
              <div>
                <dt className="text-text-muted">Email</dt>
                <dd className="break-all font-medium">{seller.email}</dd>
              </div>
            </dl>
          ) : (
            <p className="mt-4 text-sm text-text-muted">No seller loaded.</p>
          )}
        </section>
      </div>

      {/* Actions */}
      <div className="sticky bottom-0 z-10 border-t border-border bg-background/95 py-4 backdrop-blur-sm">
        <div className="flex flex-wrap gap-3">
          <Button onClick={onApprove} disabled={busy}>
            {busy ? 'Working…' : 'Approve & publish'}
          </Button>
          <Button
            variant="outline"
            type="button"
            className="text-red-600 border-red-200 hover:bg-red-50"
            disabled={busy}
            onClick={() => {
              setRejectOpen(true)
            }}
          >
            Reject
          </Button>
        </div>
      </div>

      {rejectOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div
            role="dialog"
            aria-labelledby="reject-title"
            className="w-full max-w-md rounded-xl border border-border bg-white p-6 shadow-lg"
          >
            <h2 id="reject-title" className="text-lg font-semibold">
              Reject listing
            </h2>
            <p className="mt-2 text-sm text-text-secondary">
              Seller will see this reason in their dashboard.
            </p>
            <textarea
              className="mt-4 w-full min-h-[100px] rounded-lg border border-border px-3 py-2 text-sm outline-none ring-primary focus:ring-2"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            />
            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setRejectOpen(false)}
              >
                Cancel
              </Button>
              <Button type="button" disabled={busy} onClick={onReject}>
                Confirm reject
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
