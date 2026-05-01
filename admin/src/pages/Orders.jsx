import { useEffect, useState } from 'react'
import { getAdminOrders } from '../api/order.api'
import { normalizeList } from '../utils/apiHelpers'
import { formatPrice } from '../utils/formatPrice'
import { formatDateShort } from '../utils/formatDate'
import Loader from '../components/Loader'
import { mainSiteBase } from '../lib/mainSite'

const STATUSES = [
  '',
  'pending',
  'paid',
  'shipped',
  'delivered',
  'completed',
  'returned',
]

export default function Orders() {
  const [status, setStatus] = useState('')
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const main = mainSiteBase()

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setLoading(true)
      try {
        const data = await getAdminOrders({
          status: status || undefined,
          limit: 50,
        })
        if (!cancelled) setOrders(normalizeList(data))
      } catch (e) {
        console.error(e)
        if (!cancelled) setOrders([])
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [status])

  return (
    <div>
      <h1 className="text-2xl font-bold text-text-primary">All orders</h1>
      <div className="mt-4 flex flex-wrap gap-2">
        {STATUSES.map((s) => (
          <button
            key={s || 'all'}
            type="button"
            onClick={() => setStatus(s)}
            className={`rounded-full px-3 py-1 text-xs font-medium ring-1 ring-border ${
              status === s
                ? 'bg-primary text-white ring-primary'
                : 'bg-white text-text-secondary'
            }`}
          >
            {s || 'All'}
          </button>
        ))}
      </div>

      {loading ? (
        <Loader />
      ) : (
        <div className="mt-6 overflow-hidden rounded-xl border border-border bg-white shadow-sm">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-primary-light/50 text-text-secondary">
              <tr>
                <th className="px-4 py-2">ID</th>
                <th className="px-4 py-2">Status</th>
                <th className="px-4 py-2">Amount</th>
                <th className="px-4 py-2">Date</th>
                <th className="px-4 py-2" />
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => {
                const id = o.id ?? o._id
                return (
                  <tr key={id} className="border-t border-border">
                    <td className="px-4 py-2">{id}</td>
                    <td className="px-4 py-2 capitalize">{o.status}</td>
                    <td className="px-4 py-2">
                      {formatPrice(o.total_amount ?? o.amount)}
                    </td>
                    <td className="px-4 py-2">
                      {formatDateShort(o.created_at ?? o.createdAt)}
                    </td>
                    <td className="px-4 py-2 text-right">
                      <a
                        href={`${main}/orders/${id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-primary hover:underline"
                      >
                        View on site
                      </a>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
