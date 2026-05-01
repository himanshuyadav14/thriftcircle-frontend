import { useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { setFilters } from '../../store/slices/listingSlice'
import { CATEGORY_IMAGE_TILES } from '../../utils/categoryBrowseAssets'
import { PLACEHOLDER_IMAGE } from '../../utils/constants'

export default function HomeCategoryGrid() {
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const choose = (category) => {
    if (!category) {
      dispatch(setFilters({ category: '' }))
      navigate('/')
      return
    }
    dispatch(setFilters({ category }))
    navigate(`/search?category=${encodeURIComponent(category)}`)
  }

  return (
    <section className="w-full border-b border-border bg-surface pb-10 pt-2">
      <div className="mx-auto w-full px-3 sm:px-4 lg:px-6">
        <div className="mb-8 border-b border-border pb-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-primary">
            Shop fashion
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
            Browse categories
          </h2>
          <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-text-secondary sm:text-base">
            Choose a lane — listings and filters stay in sync.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-5 2xl:grid-cols-9">
          {CATEGORY_IMAGE_TILES.map(({ category, label, subtitle, image }) => {
            const isViewAll = !category
            return (
              <button
                key={category || 'all'}
                type="button"
                onClick={() => choose(category)}
                className={
                  'group flex flex-col overflow-hidden rounded-2xl border border-border bg-stone-50 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ' +
                  (isViewAll ? 'ring-2 ring-primary/25' : '')
                }
              >
                <div className="relative aspect-square overflow-hidden bg-stone-200">
                  <img
                    src={image}
                    alt={label}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    loading={category === 'Shirts' ? 'eager' : 'lazy'}
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      const el = e.currentTarget
                      if (el.dataset.fallbackApplied) return
                      el.dataset.fallbackApplied = '1'
                      el.removeAttribute('srcset')
                      el.src = PLACEHOLDER_IMAGE
                    }}
                  />
                  {isViewAll && (
                    <div className="absolute inset-0 flex items-center justify-center bg-primary/85">
                      <span className="text-sm font-bold uppercase tracking-wide text-white">
                        Shop all
                      </span>
                    </div>
                  )}
                </div>
                <div className="border-t border-border bg-white px-3 py-2.5">
                  <span className="block text-[15px] font-semibold text-text-primary">{label}</span>
                  <span className="mt-0.5 block text-xs text-text-muted">{subtitle}</span>
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
