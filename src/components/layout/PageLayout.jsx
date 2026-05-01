import { useEffect } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { openAuthModal } from '../../store/slices/authModalSlice'
import AuthModal from '../auth/AuthModal'
import Navbar from '../common/Navbar'
import CategoryPillsBar from '../common/CategoryPillsBar'
import Footer from '../common/Footer'
// TODO: Pre-footer ad grid — uncomment import + component below when wiring real ads
// import PreFooterAds from '../common/PreFooterAds'

export default function PageLayout() {
  const dispatch = useDispatch()
  const location = useLocation()
  const navigate = useNavigate()
  const st = location.state
  const openAuthFromRouter = !!st?.openAuthModal

  useEffect(() => {
    if (!openAuthFromRouter) return
    dispatch(
      openAuthModal({
        mode: st.authMode === 'register' ? 'register' : 'login',
        redirectTo: typeof st.authRedirectTo === 'string' ? st.authRedirectTo : null,
      }),
    )
    navigate(
      { pathname: location.pathname, search: location.search },
      { replace: true, state: {} },
    )
  }, [
    openAuthFromRouter,
    dispatch,
    navigate,
    location.pathname,
    location.search,
    st?.authMode,
    st?.authRedirectTo,
  ])

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <CategoryPillsBar />
      <main className="flex-1">
        <Outlet />
      </main>
      {/* TODO: <PreFooterAds /> — see PreFooterAds.jsx + AdSlot.jsx */}
      <Footer />
      <AuthModal />
    </div>
  )
}
