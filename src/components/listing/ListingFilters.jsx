import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { SlidersHorizontal, X } from 'lucide-react'
import {
  clearFilters,
  setFilters,
} from '../../store/slices/listingSlice'
import { BROWSE_CITIES, CATEGORIES, LISTING_CONDITIONS, SIZES } from '../../utils/constants'
import Button from '../common/Button'
import Input from '../common/Input'

function FilterFields({ onChange, values, city, onCityChange }) {
  return (
    <div className="space-y-4">
      <label className="block text-sm font-medium text-text-secondary">
        Category
        <select
          value={values.category}
          onChange={(e) => onChange({ category: e.target.value })}
          className="mt-1.5 w-full rounded-lg border border-border px-4 py-2.5 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="">All</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm font-medium text-text-secondary">
        City
        <select
          value={city ?? ''}
          onChange={(e) => onCityChange(e.target.value)}
          className="mt-1.5 w-full rounded-lg border border-border px-4 py-2.5 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        >
          {BROWSE_CITIES.map((c) => (
            <option key={c.value || 'all'} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm font-medium text-text-secondary">
        Size
        <select
          value={values.size}
          onChange={(e) => onChange({ size: e.target.value })}
          className="mt-1.5 w-full rounded-lg border border-border px-4 py-2.5 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="">Any</option>
          {SIZES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm font-medium text-text-secondary">
        Condition
        <select
          value={values.condition}
          onChange={(e) => onChange({ condition: e.target.value })}
          className="mt-1.5 w-full rounded-lg border border-border px-4 py-2.5 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="">Any</option>
          {LISTING_CONDITIONS.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <div className="grid grid-cols-2 gap-2">
        <Input
          label="Min ₹"
          type="number"
          value={values.minPrice}
          onChange={(e) => onChange({ minPrice: e.target.value })}
        />
        <Input
          label="Max ₹"
          type="number"
          value={values.maxPrice}
          onChange={(e) => onChange({ maxPrice: e.target.value })}
        />
      </div>
    </div>
  )
}

const emptyFilters = {
  category: '',
  city: '',
  size: '',
  condition: '',
  minPrice: '',
  maxPrice: '',
  search: '',
}

export default function ListingFilters({ onApply }) {
  const dispatch = useDispatch()
  const filters = useSelector((state) => state.listings.filters)
  const [open, setOpen] = useState(false)
  const [local, setLocal] = useState(filters)

  const merge = (patch) => {
    setLocal((prev) => ({ ...prev, ...patch }))
  }

  const apply = () => {
    dispatch(
      setFilters({
        ...local,
        city: filters.city ?? '',
      })
    )
    setOpen(false)
    if (onApply) onApply()
  }

  const reset = () => {
    dispatch(clearFilters())
    setLocal({ ...emptyFilters })
    setOpen(false)
    if (onApply) onApply()
  }

  const openSheet = () => {
    setLocal(filters)
    setOpen(true)
  }

  return (
    <>
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-24 rounded-xl border border-border bg-white p-4 shadow-sm">
          <h3 className="font-semibold text-text-primary">Filters</h3>
          <div className="mt-4">
            <FilterFields
              values={local}
              onChange={merge}
              city={filters.city ?? ''}
              onCityChange={(next) => dispatch(setFilters({ city: next }))}
            />
          </div>
          <div className="mt-4 flex gap-2">
            <Button className="flex-1" onClick={apply}>
              Apply
            </Button>
            <Button variant="outline" className="flex-1" onClick={reset}>
              Clear
            </Button>
          </div>
        </div>
      </aside>

      <div className="lg:hidden">
        <Button
          variant="outline"
          className="w-full gap-2"
          onClick={openSheet}
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filters
        </Button>

        {open && (
          <div className="fixed inset-0 z-[60] flex flex-col bg-black/40">
            <div className="mt-auto max-h-[85vh] rounded-t-2xl bg-white p-4 shadow-lg">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-lg font-semibold">Filters</span>
                <button
                  type="button"
                  className="rounded-lg p-2 hover:bg-primary-light"
                  onClick={() => setOpen(false)}
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="max-h-[55vh] overflow-y-auto">
                <FilterFields
              values={local}
              onChange={merge}
              city={filters.city ?? ''}
              onCityChange={(next) => dispatch(setFilters({ city: next }))}
            />
              </div>
              <div className="mt-4 flex gap-2 border-t border-border pt-4">
                <Button className="flex-1" onClick={apply}>
                  Apply
                </Button>
                <Button variant="outline" className="flex-1" onClick={reset}>
                  Clear
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
