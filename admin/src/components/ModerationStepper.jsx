/**
 * Horizontal stepper for listings in moderation (under_review).
 */
export default function ModerationStepper({ phase = 'in_review' }) {
  const steps = [
    {
      id: 'submitted',
      title: 'Submitted',
      hint: 'Seller sent listing for review',
      state: 'done',
    },
    {
      id: 'review',
      title: 'Under review',
      hint: 'Check details & photos below',
      state: phase === 'in_review' ? 'current' : 'done',
    },
    {
      id: 'outcome',
      title: 'Decision',
      hint: 'Approve (live) or reject',
      state: phase === 'in_review' ? 'upcoming' : 'done',
    },
  ]

  const dotClass = (state) =>
    [
      'flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold',
      state === 'done'
        ? 'bg-primary text-white'
        : state === 'current'
          ? 'bg-primary-light ring-4 ring-primary/30 text-primary'
          : 'border-2 border-dashed border-border bg-background text-text-muted',
    ].join(' ')

  return (
    <div className="rounded-xl border border-border bg-white p-6 shadow-sm">
      <h2 className="text-sm font-semibold text-text-secondary">
        Moderation workflow
      </h2>

      <ol className="mt-6 grid gap-6 sm:grid-cols-3">
        {steps.map((s, i) => (
          <li key={s.id} className="flex flex-col items-center text-center">
            <div className="flex w-full max-w-[200px] items-center sm:max-w-none">
              <span
                className={`h-1 flex-1 rounded-full transition-colors sm:rounded-l-full ${
                  i === 0
                    ? 'bg-transparent'
                    : steps[i - 1].state === 'done'
                      ? 'bg-primary'
                      : 'bg-border'
                }`}
                aria-hidden
              />
              <span className={`${dotClass(s.state)} z-[1]`}>
                {s.state === 'done' ? '✓' : i + 1}
              </span>
              <span
                className={`h-1 flex-1 rounded-full transition-colors sm:rounded-r-full ${
                  i === steps.length - 1
                    ? 'bg-transparent'
                    : s.state === 'done'
                      ? 'bg-primary'
                      : 'bg-border'
                }`}
                aria-hidden
              />
            </div>
            <p
              className={`mt-3 text-sm font-semibold ${
                s.state === 'current' ? 'text-primary' : 'text-text-primary'
              }`}
            >
              {s.title}
            </p>
            <p className="mt-1 max-w-[12rem] text-xs text-text-muted">
              {s.hint}
            </p>
          </li>
        ))}
      </ol>

      {phase === 'in_review' && (
        <p className="mt-5 rounded-lg border border-border bg-background px-3 py-2 text-xs text-text-secondary">
          <strong className="text-text-primary">Current step:</strong> Under
          review — use Approve only after you have checked every field and image.
        </p>
      )}
    </div>
  )
}
