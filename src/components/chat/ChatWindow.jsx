import { useEffect, useRef } from 'react'
import ChatBubble from './ChatBubble'
import Loader from '../common/Loader'

export default function ChatWindow({
  messages,
  loading,
  currentUserId,
  children,
}) {
  const bottom = useRef(null)

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  if (loading) {
    return <Loader />
  }

  return (
    <div className="flex h-full min-h-[320px] flex-col rounded-xl border border-border bg-white shadow-sm">
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {(messages || []).map((m, i) => (
          <ChatBubble
            key={m.id || i}
            message={m}
            isMine={
              String(m.sender_id || m.from) === String(currentUserId)
            }
          />
        ))}
        <div ref={bottom} />
      </div>
      {children}
    </div>
  )
}
