import { useDispatch, useSelector } from 'react-redux'
import { loginSuccess, logout, updateUser } from '../store/slices/authSlice'

export function useAuth() {
  const dispatch = useDispatch()
  const auth = useSelector((state) => state.auth)

  return {
    user: auth.user,
    token: auth.token,
    isLoggedIn: auth.isLoggedIn,
    loginSuccess: (payload) => dispatch(loginSuccess(payload)),
    logout: () => dispatch(logout()),
    updateUser: (payload) => dispatch(updateUser(payload)),
  }
}
