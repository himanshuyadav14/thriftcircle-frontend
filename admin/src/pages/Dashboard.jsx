import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getAdminOrders, getAdminStats } from '../api/order.api'
import { normalizeList } from '../utils/apiHelpers'
import { formatPrice } from '../utils/formatPrice'
import { formatDateShort } from '../utils/formatDate'
import Loader from '../components/Loader'

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const [s, o] = await Promise.all([
          getAdminStats(),
          getAdminOrders({ limit: 8 }),
        ])
        if (!cancelled) {
          setStats(s)
          setOrders(normalizeList(o))
        }
      } catch (e) {
        console.error(e)
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  if (loading) return <Loader />

  const cards = [
    {
      label: 'Total orders',
      value: stats?.total_orders ?? stats?.orders ?? '—',
    },
    {
      label: 'Revenue',
      value: stats?.revenue != null ? formatPrice(stats.revenue) : '—',
    },
    {
      label: 'Users',
      value: stats?.total_users ?? stats?.users ?? '—',
    },
    {
      label: 'Listings',
      value: stats?.total_listings ?? stats?.listings ?? '—',
    },
  ]

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-text-primary">Dashboard</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <div
            key={c.label}
            className="rounded-xl border border-border bg-white p-4 shadow-sm"
          >
            <p className="text-sm text-text-secondary">{c.label}</p>
            <p className="mt-2 text-2xl font-bold text-text-primary">
              {c.value}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-4">
        <Link
          to="/moderation"
          className="inline-flex items-center gap-2 rounded-lg border border-primary px-4 py-2 text-sm font-medium text-primary hover:bg-primary-light"
        >
          Moderation queue
          {(stats?.pending_moderation ?? stats?.pendingModeration ?? 0) >
            0 && (
            <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-white">
              {stats.pending_moderation ?? stats.pendingModeration}
            </span>
          )}
        </Link>
        <Link
          to="/orders"
          className="rounded-lg border border-primary px-4 py-2 text-sm font-medium text-primary hover:bg-primary-light"
        >
          All orders
        </Link>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-white shadow-sm">
        <div className="border-b border-border px-4 py-3 font-semibold">
          Recent orders
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-primary-light/50 text-text-secondary">
              <tr>
                <th className="px-4 py-2">ID</th>
                <th className="px-4 py-2">Status</th>
                <th className="px-4 py-2">Amount</th>
                <th className="px-4 py-2">Date</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id ?? o._id} className="border-t border-border">
                  <td className="px-4 py-2">{o.id ?? o._id}</td>
                  <td className="px-4 py-2 capitalize">{o.status}</td>
                  <td className="px-4 py-2">
                    {formatPrice(o.total_amount ?? o.amount)}
                  </td>
                  <td className="px-4 py-2">
                    {formatDateShort(o.created_at ?? o.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
