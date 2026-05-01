import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Bell, MessageSquare, Package } from 'lucide-react'
import {
  markAllRead,
  setNotifications,
} from '../store/slices/notificationSlice'
import {
  getNotifications,
  markAllNotificationsRead,
} from '../api/notification.api'
import { normalizeNotifications } from '../utils/apiHelpers'
import { formatRelativeTime } from '../utils/formatDate'
import Button from '../components/common/Button'
import Loader from '../components/common/Loader'

function iconFor(type) {
  const t = (type || '').toLowerCase()
  if (t.includes('order')) return Package
  if (t.includes('chat') || t.includes('message')) return MessageSquare
  return Bell
}

export default function Notifications() {
  const dispatch = useDispatch()
  const { notifications } = useSelector((state) => state.notifications)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const data = await getNotifications()
        if (!cancelled) {
          dispatch(setNotifications(normalizeNotifications(data)))
        }
      } catch (e) {
        console.log(e)
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [dispatch])

  const onMarkAll = async () => {
    try {
      await markAllNotificationsRead()
      dispatch(markAllRead())
    } catch (e) {
      console.log(e)
      dispatch(markAllRead())
    }
  }

  if (loading) return <Loader />

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-text-primary">Notifications</h1>
        <Button variant="outline" onClick={onMarkAll}>
          Mark all read
        </Button>
      </div>
      <ul className="mt-6 space-y-2">
        {notifications.length === 0 && (
          <li className="rounded-xl border border-border bg-white p-8 text-center text-text-muted shadow-sm">
            You&apos;re all caught up.
          </li>
        )}
        {notifications.map((n, i) => {
          const Icon = iconFor(n.type)
          const unread = !n.is_read
          return (
            <li
              key={n.id ?? i}
              className={
                'flex gap-3 rounded-xl border bg-white p-4 shadow-sm ' +
                (unread
                  ? 'border-l-4 border-l-primary border-border bg-primary-light'
                  : 'border-border')
              }
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary">
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-text-primary">{n.title}</p>
                <p className="text-sm text-text-secondary">{n.message}</p>
                <p className="mt-1 text-xs text-text-muted">
                  {formatRelativeTime(n.created_at)}
                </p>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
