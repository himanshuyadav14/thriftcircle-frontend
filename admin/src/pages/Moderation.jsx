import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { getModerationQueue } from '../api/listing.api'
import { normalizeList } from '../utils/apiHelpers'
import Button from '../components/Button'
import Loader from '../components/Loader'
import { PLACEHOLDER_IMAGE } from '../utils/constants'
import { getListingThumbnailUrl } from '../utils/listingImages'

export default function Moderation() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const flash = searchParams.get('flash')
  const [rows, setRows] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)

  const load = async () => {
    const data = await getModerationQueue({ limit: 100, page: 1 })
    const list = normalizeList(data)
    setRows(list)
    setTotal(
      typeof data?.pagination?.total === 'number'
        ? data.pagination.total
        : list.length,
    )
  }

  useEffect(() => {
    if (!flash) return
    const t = window.setTimeout(() => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          next.delete('flash')
          return next
        },
        { replace: true },
      )
    }, 5000)
    return () => clearTimeout(t)
  }, [flash, setSearchParams])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setLoading(true)
      try {
        await load()
      } catch (e) {
        console.error(e)
        if (!cancelled) {
          setRows([])
          setTotal(0)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  if (loading) return <Loader />

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">
            Moderation queue
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            {total === 0
              ? 'No items waiting'
              : `${total} item${total === 1 ? '' : 's'} pending review`}
          </p>
        </div>
        {total > 0 && (
          <span className="rounded-full bg-primary-light px-3 py-1 text-sm font-semibold text-primary ring-1 ring-primary/25">
            {total} in queue
          </span>
        )}
      </div>

      {flash === 'approved' && (
        <p className="mt-6 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          Listing approved and published.
        </p>
      )}
      {flash === 'rejected' && (
        <p className="mt-6 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          Listing rejected.
        </p>
      )}

      <div className="mt-6 overflow-hidden rounded-xl border border-border bg-white shadow-sm">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-primary-light/50 text-text-secondary">
            <tr>
              <th className="px-4 py-3">Listing</th>
              <th className="px-4 py-3">Seller</th>
              <th className="px-4 py-3 w-[140px]" />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const l = row.listing || row
              const id = l.id ?? l._id
              const img = getListingThumbnailUrl(l) || PLACEHOLDER_IMAGE
              const catName =
                typeof l.category === 'string'
                  ? l.category
                  : l.Category?.name || l.category?.name
              return (
                <tr key={id} className="border-t border-border">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={img}
                        alt=""
                        className="h-14 w-14 rounded-lg object-cover"
                        onError={(e) => {
                          e.target.src = PLACEHOLDER_IMAGE
                        }}
                      />
                      <div className="min-w-0">
                        <Link
                          to={`/moderation/${id}`}
                          className="font-medium text-primary hover:underline block truncate"
                        >
                          {l.title}
                        </Link>
                        <p className="text-xs text-text-muted">{catName}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-text-secondary">
                    {(l.seller || row.seller)?.username || '—'}
                  </td>
                  <td className="px-4 py-3">
                    <Button
                      type="button"
                      className="text-xs whitespace-nowrap"
                      onClick={() => navigate(`/moderation/${id}`)}
                    >
                      Open & review
                    </Button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {rows.length === 0 && (
        <p className="mt-8 text-center text-text-muted">
          Queue is empty. New seller submissions will show up here.
        </p>
      )}
    </div>
  )
}
