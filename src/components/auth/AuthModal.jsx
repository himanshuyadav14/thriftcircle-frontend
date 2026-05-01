import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Eye, EyeOff, X } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { login as loginApi, registerMultipart } from '../../api/auth.api'
import Button from '../common/Button'
import Input from '../common/Input'
import { useToast } from '../../hooks/useToast'
import { loginSuccess } from '../../store/slices/authSlice'
import {
  closeAuthModal,
  setAuthModalMode,
} from '../../store/slices/authModalSlice'

function unwrapAuthPayload(data) {
  const body = data?.data !== undefined ? data.data : data
  const user = body?.user ?? null
  const token =
    body?.accessToken ?? body?.token ?? body?.access_token ?? null
  return { user, token }
}

function LoginFields() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const redirectTo = useSelector((s) => s.authModal.redirectTo)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)

  const finishAndRoute = () => {
    dispatch(closeAuthModal())
    if (redirectTo) navigate(redirectTo, { replace: true })
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const data = await loginApi({
        email,
        password,
        username: email,
      })
      const { user, token } = unwrapAuthPayload(data)
      if (!token || !user) {
        showToast({ message: 'Token missing in response', type: 'error' })
        return
      }
      dispatch(loginSuccess({ user, token }))
      showToast({ message: 'Welcome back!', type: 'success' })
      finishAndRoute()
    } catch (err) {
      showToast({
        message: err.response?.data?.message || 'Login failed',
        type: 'error',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <h2 id="auth-modal-title" className="text-xl font-bold text-text-primary">
        Log in
      </h2>
      <p className="mt-1 text-sm text-text-secondary">
        Continue to sell, buy &amp; chat on ThriftCircle
      </p>
      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <Input
          label="Email or username"
          autoComplete="username"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <div className="relative">
          <Input
            label="Password"
            type={showPwd ? 'text' : 'password'}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button
            type="button"
            className="absolute right-3 top-9 text-text-muted hover:text-text-primary"
            onClick={() => setShowPwd(!showPwd)}
          >
            {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'Please wait…' : 'Continue'}
        </Button>
      </form>
      <p className="mt-5 border-t border-border pt-5 text-center text-sm text-text-secondary">
        Don&apos;t have an account?{' '}
        <button
          type="button"
          className="font-medium text-primary hover:underline"
          onClick={() => dispatch(setAuthModalMode('register'))}
        >
          Sign up
        </button>
      </p>
    </>
  )
}

function RegisterFields() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const redirectTo = useSelector((s) => s.authModal.redirectTo)
  const [loading, setLoading] = useState(false)
  const [showPwd, setShowPwd] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [phone, setPhone] = useState('')

  const onSubmit = async (e) => {
    e.preventDefault()
    const digits = phone.replace(/\D/g, '')
    if (digits.length < 10 || digits.length > 15) {
      showToast({ message: 'Enter a valid phone number (10–15 digits)', type: 'error' })
      return
    }
    if (password.length < 8) {
      showToast({ message: 'Password must be at least 8 characters', type: 'error' })
      return
    }
    setLoading(true)
    try {
      const fd = new FormData()
      fd.append('email', email.trim().toLowerCase())
      fd.append('password', password)
      fd.append('phone', phone.trim())

      const data = await registerMultipart(fd)
      const { user, token } = unwrapAuthPayload(data)
      if (!token || !user) {
        showToast({ message: 'Token missing after sign up', type: 'error' })
        return
      }
      dispatch(loginSuccess({ user, token }))
      showToast({ message: 'Welcome to ThriftCircle!', type: 'success' })
      dispatch(closeAuthModal())
      if (redirectTo) navigate(redirectTo, { replace: true })
    } catch (err) {
      showToast({
        message: err.response?.data?.message || 'Sign up failed',
        type: 'error',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <h2 id="auth-modal-title" className="text-xl font-bold text-text-primary">
        Create account
      </h2>
      <p className="mt-1 text-sm text-text-secondary">
        Email, phone &amp; password — you can finish your profile anytime
      </p>
      <form onSubmit={onSubmit} className="mt-6 max-h-[55vh] space-y-4 overflow-y-auto pr-1">
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Input
          label="Phone"
          type="tel"
          autoComplete="tel"
          inputMode="numeric"
          placeholder="10-digit mobile"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
        />
        <div className="relative">
          <Input
            label="Password"
            type={showPwd ? 'text' : 'password'}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
          />
          <button
            type="button"
            className="absolute right-3 top-9 text-text-muted hover:text-text-primary"
            onClick={() => setShowPwd(!showPwd)}
            aria-label={showPwd ? 'Hide password' : 'Show password'}
          >
            {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'Creating account…' : 'Create account'}
        </Button>
      </form>
      <p className="mt-4 border-t border-border pt-4 text-center text-sm text-text-secondary">
        Already have an account?{' '}
        <button
          type="button"
          className="font-medium text-primary hover:underline"
          onClick={() => dispatch(setAuthModalMode('login'))}
        >
          Log in
        </button>
      </p>
    </>
  )
}

export default function AuthModal() {
  const dispatch = useDispatch()
  const { open, mode } = useSelector((s) => ({
    open: s.authModal.open,
    mode: s.authModal.mode,
  }))
  const { isLoggedIn } = useSelector((s) => s.auth)

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  useEffect(() => {
    if (isLoggedIn && open) dispatch(closeAuthModal())
  }, [isLoggedIn, open, dispatch])

  if (!open) return null

  const modal = (
    <div className="fixed inset-0 z-[200] overflow-y-auto">
      <button
        type="button"
        aria-label="Close"
        className="fixed inset-0 bg-black/55 backdrop-blur-[1px] transition-colors"
        onClick={() => dispatch(closeAuthModal())}
      />
      <div className="relative mx-auto flex min-h-full justify-center px-4 py-8 sm:items-center sm:py-16">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-modal-title"
          className="relative mt-12 w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-black/5 sm:mt-0 sm:p-8"
          onMouseDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => dispatch(closeAuthModal())}
            className="absolute right-4 top-4 rounded-full p-1.5 text-text-muted hover:bg-primary-light hover:text-text-primary"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="mb-5 flex justify-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-light text-2xl text-primary shadow-inner">
              ✶
            </div>
          </div>
          {mode === 'register' ? <RegisterFields /> : <LoginFields />}
          <p className="mt-6 text-center text-[11px] leading-relaxed text-text-muted">
            By continuing you agree to ThriftCircle&apos;s marketplace rules. Messages and listings may be moderated.
          </p>
        </div>
      </div>
    </div>
  )

  if (typeof document === 'undefined') return null
  return createPortal(modal, document.body)
}
