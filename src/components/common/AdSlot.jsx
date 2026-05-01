/**
 * Publisher placeholder slots — swap for GPT / direct sold ads later.
 */
export default function AdSlot({
  variant = 'skyscraper',
  label = 'Advertisement',
  className = '',
}) {
  if (variant === 'leaderboard') {
    return (
      <aside
        className={
          `mx-auto flex w-full max-w-5xl flex-col items-center justify-center rounded-xl border border-dashed border-border bg-stone-100/80 text-center ${className}`
        }
        aria-label={label}
      >
        <div className="flex min-h-[90px] w-full flex-col items-center justify-center px-4 py-6 md:min-h-[100px]">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">
            {label}
          </span>
          <span className="mt-1 text-xs text-text-muted">Leaderboard • e.g. 728×90 / responsive</span>
        </div>
      </aside>
    )
  }

  if (variant === 'rectangle') {
    return (
      <aside
        className={
          `flex w-full flex-col items-center justify-center rounded-xl border border-dashed border-border bg-stone-100/80 py-10 text-center md:py-14 ${className}`
        }
        aria-label={label}
      >
        <span className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">
          {label}
        </span>
        <span className="mt-1 text-xs text-text-muted">Medium rectangle • responsive</span>
      </aside>
    )
  }

  return (
    <aside
      className={
        `flex min-h-[min(600px,70vh)] w-full flex-col items-center justify-center rounded-xl border border-dashed border-border bg-stone-100/70 px-2 py-6 text-center md:min-h-[600px] ${className}`
      }
      aria-label={label}
    >
      <span className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">
        {label}
      </span>
      <span className="mt-2 max-w-[100px] text-xs leading-snug text-text-muted">
        Skyscraper • wire your slot ID here
      </span>
    </aside>
  )
}
