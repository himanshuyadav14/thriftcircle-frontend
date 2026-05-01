import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import {
  confirmDelivery,
  getOrderById,
  requestReturn,
} from '../api/order.api'
import { formatPrice } from '../utils/formatPrice'
import { formatDateShort, daysSince } from '../utils/formatDate'
import OrderTimeline from '../components/order/OrderTimeline'
import Button from '../components/common/Button'
import Loader from '../components/common/Loader'
import { useToast } from '../hooks/useToast'
import { ORDER_STATUS_COLORS } from '../utils/constants'

const STATUS_HELP = {
  pending: 'Waiting for payment. Complete checkout to continue.',
  paid: 'Paid. Courier pickup is being booked or will update soon.',
  pickup_scheduled: 'Courier assigned — seller should hand over the parcel for pickup.',
  picked_up: 'Parcel picked up from seller.',
  shipped: 'In transit toward you.',
  delivered: 'Marked delivered — confirm if you received the item.',
  completed: 'Order completed.',
  return_requested: 'Buyer requested a return.',
  returned: 'Item returned.',
  cancelled: 'This order was cancelled.',
}

function orderStatusLabel(raw) {
  const s = (raw || '').toLowerCase().replace(/_/g, ' ')
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : 'Unknown'
}

function MetaBlock({ title, rows }) {
  const visible = rows.filter(([, val]) => val != null && String(val).trim() !== '')
  if (!visible.length) return null
  return (
    <div className="mt-6 rounded-xl border border-border bg-white p-4 shadow-sm">
      <h2 className="text-sm font-semibold text-text-primary">{title}</h2>
      <dl className="mt-3 space-y-2 text-sm">
        {visible.map(([k, val]) => (
          <div key={k} className="flex flex-col gap-0.5 sm:flex-row sm:gap-4">
            <dt className="shrink-0 text-text-secondary sm:w-40">{k}</dt>
            <dd className="min-w-0 break-all font-mono text-[13px] text-text-primary">{val}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

export default function OrderDetail() {
  const { id } = useParams()
  const me = useSelector((state) => state.auth.user)
  const { showToast } = useToast()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)

  const refreshOrder = async () => {
    setOrder(await getOrderById(id))
  }

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setLoading(true)
      try {
        const o = await getOrderById(id)
        if (!cancelled) setOrder(o)
      } catch (e) {
        console.log(e)
        if (!cancelled) setOrder(null)
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [id])

  const onConfirm = async () => {
    setBusy(true)
    try {
      await confirmDelivery(id)
      showToast({ message: 'Delivery confirmed', type: 'success' })
      await refreshOrder()
    } catch (e) {
      console.log(e)
      showToast({ message: 'Action failed', type: 'error' })
    } finally {
      setBusy(false)
    }
  }

  const onReturn = async () => {
    setBusy(true)
    try {
      await requestReturn(id, { reason: 'Buyer return request' })
      showToast({ message: 'Return requested', type: 'success' })
      await refreshOrder()
    } catch (e) {
      console.log(e)
      showToast({ message: 'Request failed', type: 'error' })
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <Loader />
  if (!order) return <div className="px-4 py-16 text-center text-text-muted">Order not found.</div>

  const listing = order.listing || {}
  const buyerId = order.buyer_id ?? order.buyer?.id
  const isBuyer = String(buyerId) === String(me?.id)
  const deliveredAt = order.delivered_at || order.timeline?.find((t) => (t.status || t.label) === 'delivered')?.at
  const canReturn =
    isBuyer &&
    deliveredAt &&
    daysSince(deliveredAt) <= 3 &&
    ['delivered', 'completed'].includes((order.status || '').toLowerCase())

  const commission =
    order.platform_commission ??
    order.commission_amount ??
    order.commission ??
    0
  const payout = order.seller_payout ?? order.payout ?? 0
  const itemTotal = order.amount ?? order.total_amount ?? order.item_amount ?? listing.price ?? 0

  const statusKey = (order.status || 'pending').toLowerCase()
  const statusColor = ORDER_STATUS_COLORS[statusKey] || ORDER_STATUS_COLORS.pending
  const statusHelp = STATUS_HELP[statusKey] || ''

  const courier = order.courier_name ?? order.courier
  const awb = order.awb_number ?? order.awb

  const updatedFoot = formatDateShort(order.updatedAt ?? order.updated_at)
  const createdFoot = formatDateShort(order.createdAt ?? order.created_at)

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-bold text-text-primary">Order detail</h1>

      <div className="mt-6 rounded-xl border border-border bg-white p-4 shadow-sm">
        <p className="font-medium text-text-primary">{listing.title || 'Order item'}</p>
        <p className="mt-2 text-xs text-text-muted break-all font-mono">Order ID · {order.id ?? order._id}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusColor}`}>
            {orderStatusLabel(order.status)}
          </span>
          {statusHelp && (
            <p className="w-full text-sm text-text-secondary sm:w-auto">{statusHelp}</p>
          )}
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-xl border border-border bg-white shadow-sm">
        <table className="w-full text-sm">
          <tbody>
            <tr className="border-b border-border">
              <td className="px-4 py-3 text-text-secondary">Order total</td>
              <td className="px-4 py-3 text-right font-medium">{formatPrice(itemTotal)}</td>
            </tr>
            <tr className="border-b border-border">
              <td className="px-4 py-3 text-text-secondary">Platform commission</td>
              <td className="px-4 py-3 text-right">{formatPrice(commission)}</td>
            </tr>
            <tr>
              <td className="px-4 py-3 text-text-secondary">Seller payout</td>
              <td className="px-4 py-3 text-right font-medium">{formatPrice(payout)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <MetaBlock
        title="Payment (Razorpay)"
        rows={[
          ['Razorpay order ID', order.razorpay_order_id],
          ['Razorpay payment ID', order.razorpay_payment_id],
        ]}
      />

      <MetaBlock
        title="Shipping (Shiprocket)"
        rows={[
          ['Shiprocket order ID', order.shiprocket_order_id],
          ['Shipment ID', order.shiprocket_shipment_id],
          ['AWB', awb],
          ['Courier', courier],
          ['Tracking URL', order.tracking_url],
        ]}
      />

      {order.razorpay_payment_id && !order.shiprocket_order_id && (
        <p className="mt-2 text-sm text-text-secondary">
          Shiprocket order and AWB appear here after courier booking succeeds. If this stays empty, check
          backend logs for Shiprocket errors or credentials.
        </p>
      )}

      {(order.tracking_url || awb || courier) && (
        <div className="mt-6 rounded-xl border border-border bg-white p-4 shadow-sm text-sm">
          <p className="font-semibold text-text-primary">Quick tracking</p>
          {courier && (
            <p className="mt-2 text-text-secondary">
              Courier: <span className="font-medium text-text-primary">{courier}</span>
            </p>
          )}
          {awb && (
            <p className="text-text-secondary">
              AWB: <span className="font-mono text-text-primary">{awb}</span>
            </p>
          )}
          {order.tracking_url && (
            <a href={order.tracking_url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-primary hover:underline">
              Open tracking link
            </a>
          )}
        </div>
      )}

      <div className="mt-8">
        <h2 className="font-semibold text-text-primary">Timeline</h2>
        <div className="mt-4">
          <OrderTimeline events={order.timeline || order.status_history || []} />
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-2">
        {isBuyer && ['shipped', 'paid'].includes((order.status || '').toLowerCase()) && (
          <Button onClick={onConfirm} disabled={busy}>Confirm delivery</Button>
        )}
        {canReturn && (
          <Button variant="outline" onClick={onReturn} disabled={busy}>Return request</Button>
        )}
      </div>

      {(updatedFoot || createdFoot) && (
        <p className="mt-6 text-xs text-text-muted">
          {updatedFoot && <>Updated {updatedFoot} </>}
          {createdFoot && <>· Placed {createdFoot}</>}
        </p>
      )}
    </div>
  )
}
