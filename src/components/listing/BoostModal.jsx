import { useState } from 'react'
import { X } from 'lucide-react'
import api from '../../api/axios.config'
import { BOOST_PLANS } from '../../utils/constants'
import { loadRazorpay } from '../../utils/razorpay'
import Button from '../common/Button'
import { useToast } from '../../hooks/useToast'

export default function BoostModal({ listingId, listingTitle, onClose, onSuccess }) {
  const { showToast } = useToast()
  const [loading, setLoading] = useState(false)
  const [selected, setSelected] = useState(BOOST_PLANS[1])

  const pay = async () => {
    setLoading(true)
    try {
      const ok = await loadRazorpay()
      if (!ok || !window.Razorpay) {
        showToast({ message: 'Could not load Razorpay', type: 'error' })
        return
      }

      const { data } = await api.post(`/listings/${listingId}/boost`, {
        plan_id: selected.id,
        plan: selected.id,
        amount: selected.price,
        days: selected.days,
      })

      const order = data.order || data.payment || data
      const key = import.meta.env.VITE_RAZORPAY_KEY_ID
      const razorpayOrderId =
        order.razorpay_order_id || order.id || order.order_id

      if (!razorpayOrderId || !key) {
        showToast({
          message: data.message || 'Boost initiated (check backend response)',
          type: 'success',
        })
        onSuccess?.()
        onClose()
        return
      }

      const options = {
        key,
        amount: (order.amount ?? selected.price) * 100,
        currency: order.currency || 'INR',
        name: 'ThriftCircle Boost',
        description: listingTitle || 'Listing boost',
        order_id: razorpayOrderId,
        handler: async (response) => {
          try {
            await api.post('/listings/boost/verify-payment', {
              ...response,
              listing_id: listingId,
            })
            showToast({ message: 'Boost activated!', type: 'success' })
            onSuccess?.()
            onClose()
          } catch (err) {
            console.log(err)
            showToast({ message: 'Verification failed', type: 'error' })
          }
        },
        theme: { color: '#E8622A' },
      }

      const rzp = new window.Razorpay(options)
      rzp.open()
    } catch (err) {
      console.log(err)
      showToast({
        message: err.response?.data?.message || 'Boost payment failed',
        type: 'error',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-border bg-white p-6 shadow-lg">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-text-primary">Boost listing</h2>
          <button type="button" className="rounded-lg p-2 hover:bg-primary-light" onClick={onClose}>
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {BOOST_PLANS.map((plan) => (
            <button
              key={plan.id}
              type="button"
              onClick={() => setSelected(plan)}
              className={
                'rounded-xl border p-4 text-left shadow-sm transition-shadow hover:shadow-md ' +
                (selected.id === plan.id
                  ? 'border-primary bg-primary-light ring-2 ring-primary'
                  : 'border-border bg-white')
              }
            >
              <p className="font-semibold text-text-primary">{plan.name}</p>
              <p className="mt-2 text-2xl font-bold text-primary">{plan.label}</p>
            </button>
          ))}
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={pay} disabled={loading}>
            {loading ? 'Please wait...' : 'Pay with Razorpay'}
          </Button>
        </div>
      </div>
    </div>
  )
}
