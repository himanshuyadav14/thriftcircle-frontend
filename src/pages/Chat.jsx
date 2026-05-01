import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { getChatRooms, getRoomMessages, sendMessage } from '../api/chat.api'
import { normalizeList } from '../utils/apiHelpers'
import { useSocket } from '../hooks/useSocket'
import ChatWindow from '../components/chat/ChatWindow'
import Button from '../components/common/Button'
import Loader from '../components/common/Loader'

export default function Chat() {
  const user = useSelector((state) => state.auth.user)
  const socket = useSocket()
  const [rooms, setRooms] = useState([])
  const [activeId, setActiveId] = useState(null)
  const [messages, setMessages] = useState([])
  const [loadingRooms, setLoadingRooms] = useState(true)
  const [loadingMsgs, setLoadingMsgs] = useState(false)
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const data = await getChatRooms()
        if (!cancelled) {
          const list = normalizeList(data)
          setRooms(list)
          setActiveId((prev) => {
            if (prev) return prev
            if (!list.length) return null
            return list[0].id ?? list[0]._id
          })
        }
      } catch (e) {
        console.log(e)
        if (!cancelled) setRooms([])
      } finally {
        if (!cancelled) setLoadingRooms(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!activeId) return undefined
    let cancelled = false
    ;(async () => {
      setLoadingMsgs(true)
      try {
        const data = await getRoomMessages(activeId)
        if (!cancelled) setMessages(normalizeList(data))
      } catch (e) {
        console.log(e)
        if (!cancelled) setMessages([])
      } finally {
        if (!cancelled) setLoadingMsgs(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [activeId])

  useEffect(() => {
    if (!socket || !activeId) return undefined
    const handler = (msg) => {
      const rid = msg.room_id ?? msg.roomId
      if (String(rid) === String(activeId)) {
        setMessages((prev) => [...prev, msg])
      }
    }
    socket.on('message', handler)
    return () => {
      socket.off('message', handler)
    }
  }, [socket, activeId])

  const onSend = async (e) => {
    e.preventDefault()
    if (!text.trim() || !activeId) return
    setSending(true)
    try {
      const payload = await sendMessage({
        room_id: activeId,
        body: text.trim(),
      })
      const msg = payload.message || payload
      setMessages((prev) => [...prev, msg])
      setText('')
    } catch (err) {
      console.log(err)
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="mx-auto flex max-w-7xl gap-4 px-4 py-6 sm:px-6 lg:h-[calc(100vh-8rem)] lg:px-8">
      <aside className="hidden w-72 shrink-0 flex-col rounded-xl border border-border bg-white shadow-sm lg:flex">
        <div className="border-b border-border p-3 font-semibold">Chats</div>
        {loadingRooms ? (
          <Loader className="py-6" />
        ) : (
          <div className="flex-1 overflow-y-auto">
            {rooms.map((r) => {
              const id = r.id ?? r._id
              const other = r.other_user || r.user || {}
              const label = other.username || other.full_name || 'Chat'
              const last = r.last_message?.body || r.preview || ''
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveId(id)}
                  className={`w-full border-b border-border px-3 py-3 text-left text-sm hover:bg-primary-light ${
                    String(activeId) === String(id) ? 'bg-primary-light' : ''
                  }`}
                >
                  <p className="font-medium text-text-primary">{label}</p>
                  <p className="truncate text-xs text-text-muted">{last}</p>
                </button>
              )
            })}
          </div>
        )}
      </aside>

      <div className="flex min-h-[420px] flex-1 flex-col">
        <div className="mb-2 lg:hidden">
          <select
            className="w-full rounded-lg border border-border px-3 py-2 text-sm"
            value={activeId || ''}
            onChange={(e) => setActiveId(e.target.value)}
          >
            {rooms.map((r) => (
              <option key={r.id ?? r._id} value={r.id ?? r._id}>
                {(r.other_user || r.user)?.username || 'Room'}
              </option>
            ))}
          </select>
        </div>

        <ChatWindow
          messages={messages}
          loading={loadingMsgs}
          currentUserId={user?.id}
        >
          <form onSubmit={onSend} className="flex gap-2 border-t border-border p-3">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 rounded-lg border border-border px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
            <Button type="submit" disabled={sending}>
              Send
            </Button>
          </form>
        </ChatWindow>
      </div>
    </div>
  )
}
