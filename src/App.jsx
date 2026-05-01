import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import PageLayout from './components/layout/PageLayout'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import ListingDetail from './pages/ListingDetail'
import Search from './pages/Search'
import Profile from './pages/Profile'
import ProfileEdit from './pages/ProfileEdit'
import CreateListing from './pages/CreateListing'
import EditListing from './pages/EditListing'
import MyListings from './pages/MyListings'
import Orders from './pages/Orders'
import OrderDetail from './pages/OrderDetail'
import Checkout from './pages/Checkout'
import Chat from './pages/Chat'
import Notifications from './pages/Notifications'
function ProtectedRoute() {
  const { isLoggedIn } = useSelector((state) => state.auth)
  const location = useLocation()
  if (!isLoggedIn) {
    return (
      <Navigate
        to="/"
        replace
        state={{
          openAuthModal: true,
          authMode: 'login',
          authRedirectTo: `${location.pathname}${location.search || ''}`,
        }}
      />
    )
  }
  return <Outlet />
}

function GuestRoute() {
  const { isLoggedIn } = useSelector((state) => state.auth)
  if (isLoggedIn) {
    return <Navigate to="/" replace />
  }
  return <Outlet />
}

export default function App() {
  return (
    <Routes>
      <Route element={<PageLayout />}>
        <Route index element={<Home />} />

        <Route element={<GuestRoute />}>
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
        </Route>

        <Route path="listings/:id" element={<ListingDetail />} />
        <Route path="search" element={<Search />} />

        <Route element={<ProtectedRoute />}>
          <Route path="profile/edit" element={<ProfileEdit />} />
          <Route path="create-listing" element={<CreateListing />} />
          <Route path="edit-listing/:id" element={<EditListing />} />
          <Route path="my-listings" element={<MyListings />} />
          <Route path="orders" element={<Orders />} />
          <Route path="orders/:id" element={<OrderDetail />} />
          <Route path="checkout/:listingId" element={<Checkout />} />
          <Route path="chat" element={<Chat />} />
          <Route path="notifications" element={<Notifications />} />
        </Route>

        <Route path="profile/:username" element={<Profile />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
