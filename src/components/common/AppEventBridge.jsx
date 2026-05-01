import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useToast } from '../../hooks/useToast'
import { APP_NAVIGATE_EVENT, APP_TOAST_EVENT } from '../../utils/appEvents'

export default function AppEventBridge() {
  const navigate = useNavigate()
  const { showToast } = useToast()

  useEffect(() => {
    const onToast = (e) => {
      const detail = e.detail || {}
      if (!detail.message) return
      showToast({ message: detail.message, type: detail.type || 'success' })
    }

    const onNavigate = (e) => {
      const { to, opts } = e.detail || {}
      if (!to) return
      navigate(to, opts || { replace: true })
    }

    window.addEventListener(APP_TOAST_EVENT, onToast)
    window.addEventListener(APP_NAVIGATE_EVENT, onNavigate)
    return () => {
      window.removeEventListener(APP_TOAST_EVENT, onToast)
      window.removeEventListener(APP_NAVIGATE_EVENT, onNavigate)
    }
  }, [navigate, showToast])

  return null
}

