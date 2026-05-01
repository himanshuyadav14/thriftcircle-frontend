import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { verifyPayment } from '../api/order.api'
import { getListingById } from '../api/listing.api'
import { loadRazorpay } from '../utils/razorpay'
import api from '../api/axios.config'
import { formatPrice } from '../utils/formatPrice'
import Button from '../components/common/Button'
import Input from '../components/common/Input'
import Loader from '../components/common/Loader'
import { useToast } from '../hooks/useToast'

export default function Checkout() {
  const { listingId } = useParams()
  const navigate = useNavigate()
  const user = useSelector((state) => state.auth.user)
  const { showToast } = useToast()
  const [listing, setListing] = useState(null)
  const [loading, setLoading] = useState(true)
  const [paying, setPaying] = useState(false)
  const [name, setName] = useState(() => user?.full_name || '')
  const [phone, setPhone] = useState(() =>
    user?.phone != null ? String(user.phone).replace(/\D/g, '') : '',
  )
  const [line1, setLine1] = useState('')
  const [line2, setLine2] = useState('')
  const [city, setCity] = useState(() => user?.city || '')
  const [addrState, setAddrState] = useState(() => user?.state || '')
  const [pincode, setPincode] = useState('')

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const data = await getListingById(listingId)
        const envelope = data?.data !== undefined ? data.data : data
        const l = envelope?.listing ?? envelope
        if (!cancelled) setListing(l ?? null)
      } catch (e) {
        console.log(e)
        if (!cancelled) setListing(null)
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [listingId])

  const handlePayment = async () => {
    const phoneDigits = phone.replace(/\D/g, '')
    if (!name.trim() || phoneDigits.length < 10 || !line1.trim() || !city.trim() || !addrState.trim() || pincode.trim().length < 6) {
      showToast({
        message:
          'Fill full name, 10-digit mobile, address, state and PIN code',
        type: 'error',
      })
      return
    }
    setPaying(true)
    try {
      await loadRazorpay()
      if (!window.Razorpay) {
        showToast({ message: 'Razorpay failed to load', type: 'error' })
        setPaying(false)
        return
      }

      const street = [line1.trim(), line2.trim()].filter(Boolean).join(', ')

      /** Matches POST /orders validators: name, phone, address, city, state, pincode */
      const delivery_address = {
        name: name.trim(),
        phone: phoneDigits.slice(-10),
        address: street,
        city: city.trim(),
        state: addrState.trim(),
        pincode: pincode.trim(),
      }

      const { data: res } = await api.post('/orders', {
        listing_id: listingId,
        delivery_address,
      })

      const payload = res?.data !== undefined ? res.data : res
      const ord = payload?.order ?? payload
      const rzOrderId = payload?.razorpay_order_id ?? ord?.razorpay_order_id

      if (!rzOrderId) {
        showToast({
          message: 'Payment could not start: no Razorpay order id from server',
          type: 'error',
        })
        setPaying(false)
        return
      }

      const key =
        import.meta.env.VITE_RAZORPAY_KEY_ID || payload?.razorpayKeyId
      if (!key) {
        showToast({
          message:
            'Set VITE_RAZORPAY_KEY_ID in frontend .env (same Key ID as backend RAZORPAY_KEY_ID)',
          type: 'error',
        })
        setPaying(false)
        return
      }

      const orderId = ord.id ?? ord._id

      /**
       * With Orders API, amount/currency must NOT be passed — they come from order_id.
       * Passing amount here often causes "Something went wrong" if it mismatches by 1 paisa.
       */
      const options = {
        key,
        name: 'ThriftCircle',
        description: (listing.title || 'Order').slice(0, 250),
        order_id: rzOrderId,
        handler: async (response) => {
          try {
            await verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            })
            navigate(`/orders/${orderId}`)
          } catch (e) {
            console.error('verify-payment', e)
            showToast({
              message:
                e.response?.data?.message ||
                'Payment received but verification failed. Check orders or try support.',
              type: 'error',
            })
          } finally {
            setPaying(false)
          }
        },
        prefill: {
          name: name.trim() || user?.full_name,
          email: user?.email,
          contact: phoneDigits.slice(-10),
        },
        theme: { color: '#E8622A' },
        modal: {
          ondismiss: () => setPaying(false),
        },
      }

      const rzp = new window.Razorpay(options)
      rzp.on('payment.failed', (r) => {
        const msg =
          r?.error?.description ||
          r?.error?.reason ||
          'Payment failed'
        showToast({ message: msg, type: 'error' })
        setPaying(false)
      })
      rzp.open()
    } catch (error) {
      console.log('Payment error:', error)
      showToast({
        message: error.response?.data?.message || 'Payment error',
        type: 'error',
      })
      setPaying(false)
    }
  }

  if (loading) return <Loader />
  if (!listing) return <div className="px-4 py-16 text-center">Listing not found.</div>

  const total = listing.price

  return (
    <div className="mx-auto grid max-w-5xl gap-8 px-4 py-8 lg:grid-cols-2">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Checkout</h1>
        <div className="mt-6 space-y-4 rounded-xl border border-border bg-white p-6 shadow-sm">
          <Input
            label="Full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            required
          />
          <Input
            label="Mobile number"
            type="tel"
            inputMode="numeric"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            autoComplete="tel"
            required
          />
          <Input label="Address line 1" value={line1} onChange={(e) => setLine1(e.target.value)} required />
          <Input label="Address line 2 (optional)" value={line2} onChange={(e) => setLine2(e.target.value)} />
          <Input label="City" value={city} onChange={(e) => setCity(e.target.value)} required />
          <Input
            label="State"
            placeholder="e.g. Rajasthan"
            value={addrState}
            onChange={(e) => setAddrState(e.target.value)}
            autoComplete="address-level1"
            required
          />
          <Input label="PIN code" value={pincode} onChange={(e) => setPincode(e.target.value)} required />
        </div>
      </div>
      <div>
        <div className="sticky top-24 rounded-xl border border-border bg-white p-6 shadow-sm">
          <h2 className="font-semibold text-text-primary">Order summary</h2>
          <p className="mt-2 text-sm text-text-secondary">{listing.title}</p>
          <div className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
            <div className="flex justify-between">
              <span className="text-text-secondary">Item</span>
              <span>{formatPrice(total)}</span>
            </div>
            <div className="flex justify-between font-bold">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>
          </div>
          <Button className="mt-6 w-full" onClick={handlePayment} disabled={paying}>
            {paying ? 'Loading...' : 'Pay now'}
          </Button>
        </div>
      </div>
    </div>
  )
}
