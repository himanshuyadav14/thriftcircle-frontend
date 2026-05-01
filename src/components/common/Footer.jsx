import { Link } from 'react-router-dom'

/*
 * TODO: Rich footer — locations grid, category strip, social/app CTAs, dark bar
 * (previous version lived in git history; restore when content & links are final)
 */
export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="mt-auto border-t border-border bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
          <Link
            to="/"
            className="text-lg font-bold text-primary hover:opacity-90"
          >
            ThriftCircle
          </Link>

          <nav
            aria-label="Footer"
            className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-sm text-text-secondary"
          >
            <Link to="/search" className="hover:text-primary">
              Browse
            </Link>
            <Link to="/create-listing" className="hover:text-primary">
              Sell
            </Link>
          </nav>

          <p className="text-center text-xs text-text-muted sm:text-right">
            © {year} ThriftCircle
          </p>
        </div>
      </div>
    </footer>
  )
}
