import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { updateUser } from '../store/slices/authSlice'
import { updateProfileMultipart } from '../api/user.api'
import Button from '../components/common/Button'
import Input from '../components/common/Input'
import { INDIAN_STATES } from '../utils/constants'
import { useToast } from '../hooks/useToast'

export default function ProfileEdit() {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const user = useSelector((state) => state.auth.user)
  const { showToast } = useToast()
  const [full_name, setFullName] = useState(user?.full_name || '')
  const [bio, setBio] = useState(user?.bio || '')
  const [city, setCity] = useState(user?.city || '')
  const [stateVal, setStateVal] = useState(user?.state || '')
  const [avatarFile, setAvatarFile] = useState(null)
  const [loading, setLoading] = useState(false)

  const avatarPreview = useMemo(() => {
    if (avatarFile) return URL.createObjectURL(avatarFile)
    return user?.avatar_url || user?.avatar || ''
  }, [avatarFile, user?.avatar_url, user?.avatar])

  const onPickAvatar = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setAvatarFile(file)
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const fd = new FormData()
      fd.append('full_name', full_name)
      fd.append('bio', bio || '')
      fd.append('city', city || '')
      fd.append('state', stateVal || '')
      if (avatarFile) fd.append('avatar', avatarFile)

      const data = await updateProfileMultipart(fd)
      const next =
        data?.data?.user ||
        data?.data?.data?.user ||
        data?.user ||
        data?.data ||
        { ...user, full_name, bio, city, state: stateVal }

      dispatch(updateUser(next))
      showToast({ message: 'Profile updated', type: 'success' })
      navigate(user?.username ? `/profile/${user.username}` : '/')
    } catch (err) {
      console.log(err)
      showToast({
        message: err.response?.data?.message || 'Update failed',
        type: 'error',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      <div className="rounded-xl border border-border bg-white p-6 shadow-sm">
        <h1 className="text-xl font-bold text-text-primary">Edit profile</h1>
        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <label className="block text-sm font-medium text-text-secondary">
            Photo
            <div className="mt-2 flex items-center gap-4">
              <div className="h-20 w-20 overflow-hidden rounded-full border border-border bg-primary-light">
                {avatarPreview ? (
                  <img src={avatarPreview} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-text-muted">
                    No photo
                  </div>
                )}
              </div>
              <input type="file" accept="image/*" onChange={onPickAvatar} />
            </div>
          </label>
          <Input label="Full name" value={full_name} onChange={(e) => setFullName(e.target.value)} />
          <label className="block text-sm font-medium text-text-secondary">
            Bio
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              className="mt-1.5 w-full rounded-lg border border-border px-4 py-2.5 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </label>
          <Input label="City" value={city} onChange={(e) => setCity(e.target.value)} />
          <label className="block text-sm font-medium text-text-secondary">
            State
            <select
              value={stateVal}
              onChange={(e) => setStateVal(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-border px-4 py-2.5 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="">Select</option>
              {INDIAN_STATES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </label>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Saving...' : 'Save'}
          </Button>
        </form>
      </div>
    </div>
  )
}
