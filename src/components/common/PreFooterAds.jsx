import { ChevronUp } from 'lucide-react'
/**
 * TODO: Mount in PageLayout (before Footer) when re-enabling global ad strip.
 * import PreFooterAds in PageLayout.jsx + render <PreFooterAds />
 */
import AdSlot from './AdSlot'

export default function PreFooterAds() {
  const scrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <section
      aria-label="Sponsored placements"
      className="border-t border-border bg-surface pb-10 pt-8"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex justify-center">
          <button
            type="button"
            onClick={scrollTop}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-sm font-medium text-text-secondary shadow-sm transition hover:border-primary hover:text-primary"
          >
            <ChevronUp className="h-4 w-4" aria-hidden strokeWidth={2} />
            Back to top
          </button>
        </div>

        <AdSlot variant="leaderboard" label="Advertisement" />

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AdSlot variant="rectangle" label="Advertisement" />
          <AdSlot variant="rectangle" label="Advertisement" />
          <AdSlot variant="rectangle" className="sm:col-span-2 lg:col-span-1" label="Advertisement" />
        </div>

      </div>
    </section>
  )
}
