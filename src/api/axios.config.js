import axios from 'axios'
import store from '../store'
import { logout } from '../store/slices/authSlice'
import { emitNavigate, emitToast } from '../utils/appEvents'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5001/api',
})

api.interceptors.request.use((config) => {
  const token = store.getState().auth.token
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      store.dispatch(logout())
      emitToast({ message: 'Session expired. Please log in again.', type: 'error' })
      emitNavigate('/', {
        replace: true,
        state: { openAuthModal: true, authMode: 'login' },
      })
    }
    return Promise.reject(error)
  }
)

export default api
