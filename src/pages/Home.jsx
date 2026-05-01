import { useCallback, useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { getFeaturedListings, getListings } from '../api/listing.api'
import { normalizeList } from '../utils/apiHelpers'
import ListingGrid from '../components/listing/ListingGrid'
import ListingFilters from '../components/listing/ListingFilters'
import Button from '../components/common/Button'
// TODO: Home ad slots — uncomment AdSlot + sidebars when integrating real inventory
// import AdSlot from '../components/common/AdSlot'
import HomeCategoryGrid from '../components/home/HomeCategoryGrid'

export default function Home() {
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
  const [featured, setFeatured] = useState([])
  const [latest, setLatest] = useState([])
  const [page, setPage] = useState(1)
  const [loadingFeat, setLoadingFeat] = useState(true)
  const [loadingList, setLoadingList] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [hasMore, setHasMore] = useState(true)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setLoadingFeat(true)
      try {
        const data = await getFeaturedListings({
          city: filters.city || undefined,
        })
        if (!cancelled) setFeatured(normalizeList(data))
      } catch (e) {
        console.log('featured', e)
        if (!cancelled) setFeatured([])
      } finally {
        if (!cancelled) setLoadingFeat(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [filters.city])

  const fetchLatest = useCallback(
    async (pageNum, append) => {
      const params = {
        page: pageNum,
        limit: 12,
        category: filters.category || undefined,
        city: filters.city || undefined,
        size: filters.size || undefined,
        condition: filters.condition || undefined,
        min_price: filters.minPrice || undefined,
        max_price: filters.maxPrice || undefined,
        search: filters.search || undefined,
      }
      const data = await getListings(params)
      const list = normalizeList(data)
      const meta = data?.meta || data?.pagination
      if (meta?.has_more === false || list.length < 12) setHasMore(false)
      else setHasMore(true)
      if (append) setLatest((prev) => [...prev, ...list])
      else setLatest(list)
    },
    [filters]
  )

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setLoadingList(true)
      setPage(1)
      try {
        await fetchLatest(1, false)
      } catch (e) {
        console.log('listings', e)
        if (!cancelled) setLatest([])
      } finally {
        if (!cancelled) setLoadingList(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [fetchLatest])

  const loadMore = async () => {
    const next = page + 1
    setLoadingMore(true)
    try {
      await fetchLatest(next, true)
      setPage(next)
    } catch (e) {
      console.log('load more', e)
    } finally {
      setLoadingMore(false)
    }
  }

  const showBrowseCategoryTiles = !(filters.category ?? '').trim()

  return (
    <div className="w-full bg-background">
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/*
          TODO: Re-enable 3-column layout with sticky skyscraper side ads (see AdSlot.jsx).
          Left aside + right aside used AdSlot variant="skyscraper".
        */}
        <div className="min-w-0 space-y-6">
          {/*
            TODO: Leaderboard + sponsored rectangle slots above the fold
            <AdSlot variant="leaderboard" />
            <AdSlot variant="rectangle" label="Sponsored" />
          */}

          {showBrowseCategoryTiles ? <HomeCategoryGrid /> : null}

          <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
            <ListingFilters key={filterKey} />

            <div className="min-w-0 flex-1 space-y-12">
              <section>
                <h2 className="mb-4 text-xl font-semibold tracking-tight text-text-primary md:text-2xl">
                  Featured picks
                </h2>
                <ListingGrid
                  listings={featured}
                  loading={loadingFeat}
                  emptyTitle="No featured listings"
                  showFeatured
                />
              </section>

              <section>
                <h2 className="mb-4 text-xl font-semibold tracking-tight text-text-primary md:text-2xl">
                  Fresh listings
                </h2>
                <ListingGrid
                  listings={latest}
                  loading={loadingList}
                  emptyTitle="No listings found"
                />
                {hasMore && latest.length > 0 && (
                  <div className="mt-6 flex justify-center">
                    <Button
                      variant="outline"
                      onClick={loadMore}
                      disabled={loadingMore}
                    >
                      {loadingMore ? 'Loading...' : 'Load more'}
                    </Button>
                  </div>
                )}
              </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
