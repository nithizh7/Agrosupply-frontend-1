import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useNotifications } from '../context/NotificationContext'

// Icon colors per notification type
const TYPE_STYLE = {
  success:  { bg: 'bg-green-100',  text: 'text-green-600',  icon: '✅' },
  warning:  { bg: 'bg-orange-100', text: 'text-orange-600', icon: '⚠️' },
  stock:    { bg: 'bg-red-100',    text: 'text-red-600',    icon: '📦' },
  transfer: { bg: 'bg-blue-100',   text: 'text-blue-600',   icon: '🔄' },
  delivery: { bg: 'bg-purple-100', text: 'text-purple-600', icon: '🚚' },
  invoice:  { bg: 'bg-yellow-100', text: 'text-yellow-600', icon: '💰' },
  user:     { bg: 'bg-indigo-100', text: 'text-indigo-600', icon: '👤' },
}

function timeAgo(date) {
  const seconds = Math.floor((new Date() - date) / 1000)
  if (seconds < 60)  return 'just now'
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
  return `${Math.floor(seconds / 86400)}d ago`
}

export default function NotificationBell() {
  const { notifications, unreadCount, markRead, markAllRead, dismiss } = useNotifications()
  const [open, setOpen] = useState(false)
  const panelRef = useRef(null)
  const navigate = useNavigate()

  // Close panel when clicking outside
  useEffect(() => {
    const handle = e => { if (panelRef.current && !panelRef.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', handle)
    return () => document.removeEventListener('mousedown', handle)
  }, [])

  const handleClick = (n) => {
    markRead(n.id)
    if (n.link) { navigate(n.link); setOpen(false) }
  }

  return (
    <div className="relative" ref={panelRef}>
      {/* Bell button */}
      <button
        onClick={() => setOpen(o => !o)}
        className="relative p-2 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors"
        title="Notifications"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 10-12 0v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>

        {/* Unread badge */}
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center px-1">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown panel */}
      {open && (
        <div className="absolute right-0 top-full mt-2 w-96 bg-white rounded-xl shadow-xl border border-gray-100 z-50 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gray-50">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-gray-800 text-sm">Notifications</span>
              {unreadCount > 0 && (
                <span className="bg-red-500 text-white text-xs font-bold rounded-full px-2 py-0.5">
                  {unreadCount} new
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                onClick={markAllRead}
                className="text-xs text-blue-600 hover:text-blue-800 font-medium"
              >
                Mark all read
              </button>
            )}
          </div>

          {/* List */}
          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="text-center py-10 text-gray-400">
                <p className="text-3xl mb-2">🔔</p>
                <p className="text-sm">No notifications yet</p>
                <p className="text-xs mt-1 text-gray-300">You're all caught up!</p>
              </div>
            ) : (
              notifications.map(n => {
                const style = TYPE_STYLE[n.type] || TYPE_STYLE.success
                return (
                  <div
                    key={n.id}
                    onClick={() => handleClick(n)}
                    className={`flex items-start gap-3 px-4 py-3 border-b border-gray-50 cursor-pointer transition-colors
                      ${n.read ? 'hover:bg-gray-50' : 'bg-blue-50 hover:bg-blue-100'}`}
                  >
                    {/* Icon */}
                    <div className={`w-8 h-8 rounded-full ${style.bg} flex items-center justify-center text-sm shrink-0 mt-0.5`}>
                      {style.icon}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm leading-snug ${n.read ? 'text-gray-600' : 'text-gray-900 font-medium'}`}>
                        {n.message}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">{timeAgo(n.time)}</p>
                    </div>

                    {/* Unread dot + dismiss */}
                    <div className="flex items-center gap-1 shrink-0">
                      {!n.read && (
                        <span className="w-2 h-2 rounded-full bg-blue-500" />
                      )}
                      <button
                        onClick={e => { e.stopPropagation(); dismiss(n.id) }}
                        className="text-gray-300 hover:text-gray-500 text-lg leading-none ml-1"
                        title="Dismiss"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                )
              })
            )}
          </div>

          {/* Footer */}
          {notifications.length > 0 && (
            <div className="px-4 py-2 border-t border-gray-100 bg-gray-50 text-center">
              <button
                
                className="text-xs text-gray-400 hover:text-gray-600"
                onClick={() => { markAllRead(); setOpen(false) }}
              >
                Close
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
