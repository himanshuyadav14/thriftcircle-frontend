import { formatRelativeTime } from '../../utils/formatDate'

export default function ChatBubble({ message, isMine }) {
  return (
    <div className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
      <div
        className={
          'max-w-[80%] rounded-2xl px-4 py-2 text-sm shadow-sm ' +
          (isMine
            ? 'rounded-br-md bg-primary text-white'
            : 'rounded-bl-md border border-border bg-white text-text-primary')
        }
      >
        <p>{message.body || message.text || message.content}</p>
        <p
          className={
            'mt-1 text-[10px] ' +
            (isMine ? 'text-white/80' : 'text-text-muted')
          }
        >
          {formatRelativeTime(message.created_at || message.sent_at)}
        </p>
      </div>
    </div>
  )
}
