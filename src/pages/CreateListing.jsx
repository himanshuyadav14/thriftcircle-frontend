import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ImagePlus, Trash2 } from 'lucide-react'
import { createListingMultipart, getCategories } from '../api/listing.api'
import { INDIAN_STATES, LISTING_CONDITIONS, PLACEHOLDER_IMAGE, SIZES } from '../utils/constants'
import { formatPrice } from '../utils/formatPrice'
import Button from '../components/common/Button'
import Input from '../components/common/Input'
import Badge from '../components/common/Badge'
import { useToast } from '../hooks/useToast'

export default function CreateListing() {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [images, setImages] = useState([])
  const [previews, setPreviews] = useState([])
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
  const [loading, setLoading] = useState(false)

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
        if (!cancelled) setCategories([])
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const onFiles = (e) => {
    const files = Array.from(e.target.files || []).slice(0, 5 - images.length)
    files.forEach((file) => {
      setImages((prev) => [...prev, file])
      setPreviews((prev) => [...prev, URL.createObjectURL(file)])
    })
    e.target.value = ''
  }

  const removeImage = (idx) => {
    setImages((prev) => prev.filter((_, i) => i !== idx))
    setPreviews((prev) => prev.filter((_, i) => i !== idx))
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    if (images.length < 2) {
      showToast({ message: 'Add at least 2 images (max 5)', type: 'error' })
      return
    }
    if (images.length > 5) {
      showToast({ message: 'Maximum 5 images', type: 'error' })
      return
    }
    if (!categoryId) {
      showToast({ message: 'Select a category', type: 'error' })
      return
    }
    if (!size || !condition) {
      showToast({ message: 'Pick size and condition', type: 'error' })
      return
    }
    setLoading(true)
    try {
      const fd = new FormData()
      fd.append('title', title.trim())
      fd.append('description', description.trim())
      fd.append('price', price)
      fd.append('original_price', original_price || '')
      fd.append('category_id', String(categoryId))
      fd.append('size', size)
      fd.append('condition', condition)
      fd.append('brand', brand)
      fd.append('city', city)
      fd.append('state', stateVal)
      images.forEach((file) => fd.append('images', file))

      await createListingMultipart(fd)
      showToast({
        message: 'Listing submitted — under review',
        type: 'success',
      })
      navigate('/my-listings')
    } catch (err) {
      console.log(err)
      showToast({
        message: err.response?.data?.message || 'Could not create listing',
        type: 'error',
      })
    } finally {
      setLoading(false)
    }
  }

  const conditionLabel =
    LISTING_CONDITIONS.find((c) => c.value === condition)?.label ?? ''

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-text-primary">Sell an item</h1>
      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <form onSubmit={onSubmit} className="space-y-4 rounded-xl border border-border bg-white p-6 shadow-sm">
          <label className="block cursor-pointer rounded-xl border-2 border-dashed border-border-hover p-8 text-center hover:border-primary">
            <ImagePlus className="mx-auto h-10 w-10 text-text-muted" />
            <p className="mt-2 text-sm text-text-secondary">2–5 photos (required)</p>
            <input type="file" accept="image/*" multiple className="hidden" onChange={onFiles} />
          </label>
          <div className="flex flex-wrap gap-2">
            {previews.map((src, i) => (
              <div key={src} className="relative h-20 w-20 overflow-hidden rounded-lg border border-border">
                <img src={src} alt="" className="h-full w-full object-cover" />
                <button type="button" className="absolute right-1 top-1 rounded bg-white/90 p-1 shadow" onClick={() => removeImage(i)}>
                  <Trash2 className="h-3 w-3 text-red-600" />
                </button>
              </div>
            ))}
          </div>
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
            <p className="mb-2 text-sm font-medium text-text-secondary">Size</p>
            <div className="flex flex-wrap gap-2">
              {SIZES.map((s) => (
                <button key={s} type="button" onClick={() => setSize(s)} className={`rounded-lg border px-3 py-1.5 text-sm ${size === s ? 'border-primary bg-primary-light text-primary' : 'border-border'}`}>{s}</button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-medium text-text-secondary">Condition</p>
            <div className="flex flex-wrap gap-2">
              {LISTING_CONDITIONS.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setCondition(value)}
                  className={`rounded-lg border px-3 py-1.5 text-sm ${condition === value ? 'border-primary bg-primary-light text-primary' : 'border-border'}`}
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
          <Button type="submit" className="w-full" disabled={loading}>{loading ? 'Submitting...' : 'Submit for review'}</Button>
        </form>

        <div className="hidden lg:block">
          <div className="sticky top-24 rounded-xl border border-border bg-white p-4 shadow-sm">
            <p className="text-sm font-medium text-text-secondary">Live preview</p>
            <div className="mt-4 overflow-hidden rounded-xl border border-border">
              <img src={previews[0] || PLACEHOLDER_IMAGE} alt="" className="aspect-[4/5] w-full object-cover" />
            </div>
            <p className="mt-3 font-semibold text-text-primary">{title || 'Title'}</p>
            <p className="text-lg font-bold text-primary">{formatPrice(price || 0)}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {conditionLabel && <Badge>{conditionLabel}</Badge>}
              {size && <Badge>{size}</Badge>}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
