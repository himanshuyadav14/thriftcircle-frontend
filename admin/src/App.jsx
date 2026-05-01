import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  Navigate,
  NavLink,
  Outlet,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom'
import { getAdminStats } from './api/order.api'
import { logout } from './store/authSlice'
import Dashboard from './pages/Dashboard'
import Moderation from './pages/Moderation'
import ModerationDetail from './pages/ModerationDetail'
import Orders from './pages/Orders'
import LoginPage from './pages/LoginPage'

function AdminShell() {
  const dispatch = useDispatch()
  const location = useLocation()
  const [queueCount, setQueueCount] = useState(null)

  useEffect(() => {
    getAdminStats()
      .then((s) =>
        setQueueCount(
          s?.pending_moderation ?? s?.pendingModeration ?? null,
        ),
      )
      .catch(() => setQueueCount(null))
  }, [location.pathname])

  const linkClass = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm font-medium ${
      isActive
        ? 'bg-primary-light text-primary'
        : 'text-text-secondary hover:bg-white/60'
    }`

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-6">
            <span className="text-lg font-bold text-primary">
              ThriftCircle Admin
            </span>
            <nav className="flex gap-1">
              <NavLink to="/" end className={linkClass}>
                Dashboard
              </NavLink>
              <NavLink to="/moderation" className={linkClass}>
                <span className="inline-flex items-center gap-2">
                  Moderation
                  {queueCount !== null && queueCount > 0 && (
                    <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-white">
                      {queueCount}
                    </span>
                  )}
                </span>
              </NavLink>
              <NavLink to="/orders" className={linkClass}>
                Orders
              </NavLink>
            </nav>
          </div>
          <button
            type="button"
            className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-text-secondary hover:bg-primary-light"
            onClick={() => dispatch(logout())}
          >
            Log out
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  )
}

function RequireAdmin() {
  const dispatch = useDispatch()
  const { isLoggedIn, user } = useSelector((s) => s.auth)
  const location = useLocation()

  if (!isLoggedIn) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }
  if (user?.role !== 'admin') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-4">
        <div className="mx-auto max-w-lg rounded-xl border border-border bg-white p-8 text-center shadow-sm">
          <h1 className="text-lg font-semibold text-text-primary">
            Access denied
          </h1>
          <p className="mt-2 text-sm text-text-secondary">
            This panel is only for administrator accounts.
          </p>
          <button
            type="button"
            className="mt-6 rounded-lg border border-border px-4 py-2 text-sm font-medium text-text-secondary hover:bg-primary-light"
            onClick={() => dispatch(logout())}
          >
            Log out
          </button>
        </div>
      </div>
    )
  }
  return <Outlet />
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<RequireAdmin />}>
        <Route element={<AdminShell />}>
          <Route index element={<Dashboard />} />
          <Route path="moderation/:id" element={<ModerationDetail />} />
          <Route path="moderation" element={<Moderation />} />
          <Route path="orders" element={<Orders />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
