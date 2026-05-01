import { Navigate } from 'react-router-dom'

/** Auth is shown in overlay modal; /login redirects for bookmarks & email links */
export default function Login() {
  return (
    <Navigate
      to="/"
      replace
      state={{ openAuthModal: true, authMode: 'login' }}
    />
  )
}
