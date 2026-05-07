export default function FlashMessages({ messages, onDismiss }) {
  if (!messages?.length) return null

  return (
    <div className="space-y-2" role="alert">
      {messages.map((m) => (
        <div
          key={m.id}
          className={`flex items-start justify-between gap-3 rounded-lg border px-4 py-3 text-sm ${
            m.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-red-200 bg-red-50 text-red-900'
          }`}
        >
          <p>{m.text}</p>
          <button
            type="button"
            onClick={() => onDismiss(m.id)}
            className="shrink-0 rounded px-1 text-lg leading-none text-current opacity-70 hover:opacity-100"
            aria-label="Dismiss"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  )
}
