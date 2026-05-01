import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getCategories, getListingById, updateListingMultipart } from '../api/listing.api'
import { INDIAN_STATES, LISTING_CONDITIONS, SIZES } from '../utils/constants'
import Button from '../components/common/Button'
import Input from '../components/common/Input'
import Loader from '../components/common/Loader'
import { useToast } from '../hooks/useToast'

export default function EditListing() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [original_price, setOriginalPrice] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [categories, setCategories] = useState([])
  const [size, setSize] = useState('')
  const [condition, setCondition] = useState('')
  const [brand, setBrand] = useState('')
  const [city, setCity] = useState('')
  const [stateVal, setStateVal] = useState('')

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const res = await getCategories()
        const body = res?.data !== undefined ? res.data : res
        const cats = body?.categories ?? []
        if (!cancelled) setCategories(cats)
      } catch (e) {
        console.log(e)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const data = await getListingById(id)
        const envelope = data?.data !== undefined ? data.data : data
        const l = envelope?.listing ?? envelope
        if (cancelled || !l) return
        setTitle(l.title || '')
        setDescription(l.description || '')
        setPrice(String(l.price ?? ''))
        setOriginalPrice(String(l.original_price ?? ''))
        const catId = l.category_id ?? l.Category?.id ?? l.category?.id
        setCategoryId(catId != null ? String(catId) : '')
        setSize(l.size || '')
        setCondition(l.condition || '')
        setBrand(l.brand || '')
        setCity(l.city || '')
        setStateVal(l.state || '')
      } catch (e) {
        console.log(e)
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [id])

  const onSubmit = async (e) => {
    e.preventDefault()
    if (!categoryId) {
      showToast({ message: 'Select a category', type: 'error' })
      return
    }
    if (!size || !condition) {
      showToast({ message: 'Pick size and condition', type: 'error' })
      return
    }
    setSaving(true)
    try {
      const fd = new FormData()
      fd.append('title', title.trim())
      fd.append('description', description.trim())
      fd.append('price', price)
      fd.append('original_price', original_price || '')
      fd.append('category_id', categoryId)
      fd.append('size', size)
      fd.append('condition', condition)
      fd.append('brand', brand)
      fd.append('city', city)
      fd.append('state', stateVal)
      await updateListingMultipart(id, fd)
      showToast({ message: 'Listing updated', type: 'success' })
      navigate('/my-listings')
    } catch (err) {
      console.log(err)
      showToast({
        message: err.response?.data?.message || 'Update failed',
        type: 'error',
      })
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Loader />

  return (
    <div className="mx-auto max-w-lg px-4 py-8">
      <h1 className="text-2xl font-bold text-text-primary">Edit listing</h1>
      <form onSubmit={onSubmit} className="mt-6 space-y-4 rounded-xl border border-border bg-white p-6 shadow-sm">
        <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
        <label className="block text-sm font-medium text-text-secondary">
          Description
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} required className="mt-1.5 w-full rounded-lg border border-border px-4 py-2.5 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <Input label="Price ₹" type="number" value={price} onChange={(e) => setPrice(e.target.value)} required />
          <Input label="Original ₹" type="number" value={original_price} onChange={(e) => setOriginalPrice(e.target.value)} />
        </div>
        <label className="block text-sm font-medium text-text-secondary">
          Category
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            required
            className="mt-1.5 w-full rounded-lg border border-border px-4 py-2.5 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="">Select</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <div>
          <p className="mb-2 text-sm text-text-secondary">Size</p>
          <div className="flex flex-wrap gap-2">
            {SIZES.map((s) => (
              <button key={s} type="button" onClick={() => setSize(s)} className={`rounded-lg border px-3 py-1.5 text-sm ${size === s ? 'border-primary bg-primary-light' : 'border-border'}`}>{s}</button>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-2 text-sm text-text-secondary">Condition</p>
          <div className="flex flex-wrap gap-2">
            {LISTING_CONDITIONS.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                onClick={() => setCondition(value)}
                className={`rounded-lg border px-3 py-1.5 text-sm ${condition === value ? 'border-primary bg-primary-light' : 'border-border'}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <Input label="Brand" value={brand} onChange={(e) => setBrand(e.target.value)} />
        <Input label="City" value={city} onChange={(e) => setCity(e.target.value)} />
        <label className="block text-sm font-medium text-text-secondary">
          State
          <select value={stateVal} onChange={(e) => setStateVal(e.target.value)} className="mt-1.5 w-full rounded-lg border border-border px-4 py-2.5 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary">
            <option value="">Select</option>
            {INDIAN_STATES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </label>
        <Button type="submit" className="w-full" disabled={saving}>{saving ? 'Saving...' : 'Save changes'}</Button>
      </form>
    </div>
  )
}
