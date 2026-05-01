import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { setFilters } from '../store/slices/listingSlice'
import { getListings } from '../api/listing.api'
import { normalizeList } from '../utils/apiHelpers'
import ListingGrid from '../components/listing/ListingGrid'
import ListingFilters from '../components/listing/ListingFilters'

export default function Search() {
  const [params] = useSearchParams()
  const dispatch = useDispatch()
  const filters = useSelector((state) => state.listings.filters)
  const filterKey = [
    filters.search,
    filters.category,
    filters.city,
    filters.size,
    filters.condition,
    filters.minPrice,
    filters.maxPrice,
  ].join('|')
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const q = params.get('q') || ''
    const cat = params.get('category') || ''
    const patch = {}
    if (q) patch.search = q
    if (cat) patch.category = cat
    if (Object.keys(patch).length) dispatch(setFilters(patch))
  }, [params, dispatch])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setLoading(true)
      try {
        const data = await getListings({
          search: filters.search || undefined,
          category: filters.category || undefined,
          city: filters.city || undefined,
          size: filters.size || undefined,
          condition: filters.condition || undefined,
          min_price: filters.minPrice || undefined,
          max_price: filters.maxPrice || undefined,
          limit: 24,
        })
        if (!cancelled) setListings(normalizeList(data))
      } catch (e) {
        console.log(e)
        if (!cancelled) setListings([])
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [filters])

  return (
    <div className="mx-auto flex w-full max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <ListingFilters key={filterKey} />
      <div className="min-w-0 flex-1">
        <h1 className="mb-4 text-xl font-bold text-text-primary">Search results</h1>
        <ListingGrid listings={listings} loading={loading} />
      </div>
    </div>
  )
}
