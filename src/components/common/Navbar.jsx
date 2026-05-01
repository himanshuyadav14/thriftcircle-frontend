import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { Bell, ChevronDown, MapPin, PlusCircle, Search } from 'lucide-react'
import { logout } from '../../store/slices/authSlice'
import { openAuthModal } from '../../store/slices/authModalSlice'
import { setFilters } from '../../store/slices/listingSlice'
import { setNotifications } from '../../store/slices/notificationSlice'
import { getNotifications } from '../../api/notification.api'
import { normalizeNotifications } from '../../utils/apiHelpers'
import { BROWSE_CITIES } from '../../utils/constants'
import Avatar from './Avatar'
import Button from './Button'
import { useToast } from '../../hooks/useToast'

function LocationSelect({ value, onChange, className = '' }) {
  return (
    <div className={`relative min-w-0 shrink-0 ${className}`}>
      <MapPin
        className="pointer-events-none absolute left-2.5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-text-muted"
        aria-hidden
      />
      <ChevronDown
        className="pointer-events-none absolute right-2 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-text-muted"
        aria-hidden
      />
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full min-w-[8.5rem] max-w-[11rem] cursor-pointer appearance-none rounded-lg border border-border bg-white py-2.5 pl-9 pr-9 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary sm:max-w-[12rem]"
        aria-label="Browse location"
      >
        {BROWSE_CITIES.map((c) => (
          <option key={c.value || 'all'} value={c.value}>
            {c.label}
          </option>
        ))}
      </select>
    </div>
  )
}

export default function Navbar() {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { user, isLoggedIn } = useSelector((state) => state.auth)
  const { filters } = useSelector((state) => state.listings)
  const { unreadCount } = useSelector((state) => state.notifications)
  const { showToast } = useToast()
  const [q, setQ] = useState('')

  const city = filters.city ?? ''

  useEffect(() => {
    if (!isLoggedIn) return
    let cancelled = false
    ;(async () => {
      try {
        const data = await getNotifications()
        if (cancelled) return
        dispatch(setNotifications(normalizeNotifications(data)))
      } catch (e) {
        console.log('notifications bootstrap', e)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [isLoggedIn, dispatch])

  /* Navbar field tracks Redux when search is set from elsewhere (e.g. /search?q=). */
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional one-way sync into local draft
    setQ(filters.search ?? '')
  }, [filters.search])

  const onSearch = (e) => {
    e.preventDefault()
    const query = q.trim()
    if (query) dispatch(setFilters({ search: query }))
    navigate(query ? `/search?q=${encodeURIComponent(query)}` : '/search')
  }

  const handleLogout = () => {
    dispatch(logout())
    showToast({ message: 'Logged out', type: 'success' })
    navigate('/')
  }

  const onCityChange = (next) => {
    dispatch(setFilters({ city: next }))
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-surface/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-7xl items-center gap-2 px-4 py-3 sm:gap-3 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="shrink-0 text-lg font-bold text-primary sm:text-xl"
          onClick={() =>
            dispatch(
              setFilters({
                category: '',
              }),
            )
          }
        >
          ThriftCircle
        </Link>

        <div className="hidden sm:block">
          <LocationSelect value={city} onChange={onCityChange} />
        </div>

        <form
          onSubmit={onSearch}
          className="relative mx-auto hidden min-w-0 max-w-2xl flex-1 md:block"
        >
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Find shirts, jeans, shoes, brands..."
            className="w-full rounded-lg border border-border py-2.5 pl-4 pr-12 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
          <button
            type="submit"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-primary p-2 text-white shadow-sm transition-opacity hover:opacity-90"
            aria-label="Search"
          >
            <Search className="h-4 w-4" strokeWidth={2.25} />
          </button>
        </form>

        <div className="ml-auto flex shrink-0 flex-wrap items-center justify-end gap-2">
          {!isLoggedIn && (
            <button
              type="button"
              onClick={() => dispatch(openAuthModal({ mode: 'login' }))}
              className="whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-text-secondary hover:bg-primary-light hover:text-primary"
            >
              Log in
            </button>
          )}
          <Link to="/create-listing" title="List an item for sale">
            <Button className="gap-1.5 px-3 py-2 sm:px-4">
              <PlusCircle className="h-4 w-4" />
              <span>Sell</span>
            </Button>
          </Link>
          {isLoggedIn && (
            <>
              <Link to="/my-listings">
                <Button variant="outline" className="px-2.5 py-2 text-sm sm:px-3">
                  My listings
                </Button>
              </Link>
              <Link to="/orders" title="Your purchases & sales">
                <Button variant="outline" className="px-2.5 py-2 text-sm sm:px-3">
                  My orders
                </Button>
              </Link>
              <Link
                to="/notifications"
                className="relative rounded-lg p-2 text-text-secondary hover:bg-primary-light"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </Link>
              <Link
                to={user?.username ? `/profile/${user.username}` : '/profile/edit'}
                className="flex items-center gap-2 rounded-lg p-1 hover:bg-primary-light"
              >
                <Avatar src={user?.avatar_url || user?.avatar} alt="" size="sm" />
              </Link>
              <Button variant="outline" className="hidden px-3 sm:inline-flex" onClick={handleLogout}>
                Log out
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="border-t border-border md:hidden">
        <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-2 sm:px-6 lg:px-8">
          <div className="shrink-0 sm:hidden">
            <LocationSelect value={city} onChange={onCityChange} className="max-w-[9.5rem]" />
          </div>
          <form onSubmit={onSearch} className="relative min-w-0 flex-1">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search..."
              className="w-full rounded-lg border border-border py-2.5 pl-4 pr-12 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-primary p-2 text-white shadow-sm transition-opacity hover:opacity-90"
              aria-label="Search"
            >
              <Search className="h-4 w-4" strokeWidth={2.25} />
            </button>
          </form>
        </div>
      </div>
    </header>
  )
}
