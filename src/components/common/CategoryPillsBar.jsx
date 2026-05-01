import { LayoutGrid } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { setFilters } from '../../store/slices/listingSlice'
import { CATEGORY_PILLS } from '../../utils/categoryBrowseAssets'

export default function CategoryPillsBar() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const activeCategory = useSelector((s) => s.listings.filters.category ?? '')
  const allCategoriesActive = !(activeCategory ?? '').trim()

  const go = (category) => {
    if (!category) {
      dispatch(setFilters({ category: '' }))
      navigate('/')
      return
    }
    dispatch(setFilters({ category }))
    navigate(`/search?category=${encodeURIComponent(category)}`)
  }

  return (
    <div className="w-full min-w-0 border-b border-border bg-surface py-3 sm:py-3.5 md:py-4">
      <div
        className="pills-strip-scroll scrollbar-pills mx-auto flex max-w-7xl min-h-[48px] items-center overflow-x-auto overflow-y-hidden overscroll-x-contain px-4 pb-2 sm:min-h-[52px] sm:px-6 lg:px-8"
      >
        <div className="flex min-w-full w-max items-center justify-center">
          <div className="inline-flex items-center gap-2 sm:gap-2.5 md:gap-3">
            <button
              type="button"
              onClick={() => go('')}
              aria-current={allCategoriesActive ? 'true' : undefined}
              className={
                'flex shrink-0 items-center gap-2 rounded-full px-3 py-2 text-sm font-medium whitespace-nowrap transition sm:px-4 ' +
                (allCategoriesActive
                  ? 'border border-primary/30 bg-primary text-white shadow-sm hover:bg-primary/90'
                  : 'bg-background text-text-secondary ring-1 ring-border hover:bg-primary-light hover:text-primary')
              }
            >
              <LayoutGrid className="h-4 w-4 shrink-0" aria-hidden />
              All categories
            </button>
            <div
              className="inline-flex shrink-0 items-center gap-2 sm:gap-2.5 md:gap-3"
              role="navigation"
              aria-label="Popular categories"
            >
              {CATEGORY_PILLS.filter((p) => p.category).map(({ category, label }) => {
                const active = activeCategory === category
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => go(category)}
                    className={
                      'shrink-0 rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap transition ' +
                      (active
                        ? 'bg-primary text-white shadow-sm'
                        : 'bg-background text-text-secondary ring-1 ring-border hover:bg-primary-light hover:text-primary')
                    }
                  >
                    {label}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
