import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { getMyOrders } from '../api/order.api'
import { normalizeList } from '../utils/apiHelpers'
import OrderCard from '../components/order/OrderCard'
import Loader from '../components/common/Loader'
import EmptyState from '../components/common/EmptyState'

export default function Orders() {
  const userId = useSelector((s) => s.auth.user?.id)
  const [tab, setTab] = useState('buying')
  const [buying, setBuying] = useState([])
  const [selling, setSelling] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!userId) {
      setBuying([])
      setSelling([])
      setLoading(false)
      return
    }
    let cancelled = false
    ;(async () => {
      setLoading(true)
      try {
        const payload = await getMyOrders()
        const all = normalizeList(payload)
        if (!cancelled) {
          setBuying(all.filter((o) => String(o.buyer_id) === String(userId)))
          setSelling(all.filter((o) => String(o.seller_id) === String(userId)))
        }
      } catch (e) {
        console.log(e)
        if (!cancelled) {
          setBuying([])
          setSelling([])
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [userId])

  const list = tab === 'buying' ? buying : selling

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-bold text-text-primary">Orders</h1>
      <div className="mt-6 flex gap-2 rounded-xl border border-border bg-white p-1 shadow-sm">
        <button
          type="button"
          className={`flex-1 rounded-lg py-2 text-sm font-medium ${
            tab === 'buying' ? 'bg-primary text-white' : 'text-text-secondary'
          }`}
          onClick={() => setTab('buying')}
        >
          Buying
        </button>
        <button
          type="button"
          className={`flex-1 rounded-lg py-2 text-sm font-medium ${
            tab === 'selling' ? 'bg-primary text-white' : 'text-text-secondary'
          }`}
          onClick={() => setTab('selling')}
        >
          Selling
        </button>
      </div>

      {loading ? (
        <Loader />
      ) : list.length === 0 ? (
        <div className="mt-8">
          <EmptyState title="No orders yet" />
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {list.map((o) => (
            <OrderCard key={o.id ?? o._id} order={o} />
          ))}
        </div>
      )}
    </div>
  )
}
