import React from 'react'
import { Bell, User, Search } from 'lucide-react'
import { supabase } from '#/lib/supabase'
import { motion, AnimatePresence } from 'framer-motion'

export function TopBar() {
  const [user, setUser] = React.useState<{ email?: string; user_metadata?: { full_name?: string; avatar_url?: string } } | null>(null)
  const [showNotifications, setShowNotifications] = React.useState(false)
  const [notifications, setNotifications] = React.useState([
    { id: 1, text: "🎉 Your Sustainability Score improved to 82 (Platinum tier)!", unread: true },
    { id: 2, text: "💡 AI Coach has prepared a new 7-Day sustainability action plan.", unread: true },
    { id: 3, text: "🎯 Target Achieved: Switch to LED bulbs goal completed successfully!", unread: false }
  ])

  React.useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) setUser(data.user)
    })
  }, [])

  const dropdownRef = React.useRef<HTMLDivElement>(null)

  // Close dropdown on click outside
  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowNotifications(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const displayName = user?.user_metadata?.full_name ?? user?.email?.split('@')[0] ?? 'User'
  const initials = displayName.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()
  const hasUnread = notifications.some(n => n.unread)

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })))
  }

  return (
    <header
      className="sticky top-0 z-30 flex items-center gap-4 px-6 py-3"
      style={{
        background: 'var(--header-bg)',
        borderBottom: '1px solid var(--line)',
        backdropFilter: 'blur(8px)',
      }}
      role="banner"
    >
      {/* Skip to main content */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 bg-[var(--leaf)] text-white px-4 py-2 rounded-lg z-50"
      >
        Skip to main content
      </a>

      {/* Search */}
      <div className="flex-1 max-w-md">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--ink-subtle)]" aria-hidden="true" />
          <input
            type="search"
            placeholder="Search insights, goals…"
            className="w-full pl-9 pr-4 py-2 text-sm rounded-xl border border-[var(--glass-border)] bg-[var(--surface)] focus:outline-none focus:ring-2 focus:ring-[var(--leaf)] focus:border-transparent placeholder:text-[var(--ink-subtle)]"
            aria-label="Search"
          />
        </div>
      </div>

      <div className="flex items-center gap-3 ml-auto relative" ref={dropdownRef}>
        {/* Notifications */}
        <div className="relative">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              setShowNotifications(prev => !prev)
              if (!showNotifications) {
                markAllRead()
              }
            }}
            className="relative p-2 rounded-xl border border-[var(--glass-border)] bg-[var(--surface)] hover:bg-[var(--accent)] transition-colors cursor-pointer"
            aria-label="Notifications"
            aria-haspopup="true"
            aria-expanded={showNotifications}
          >
            <Bell className="w-5 h-5 text-[var(--ink-muted)]" aria-hidden="true" />
            {hasUnread && (
              <span
                className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-[var(--leaf)] border-2 border-[var(--surface)]"
                aria-label="New notifications"
              />
            )}
          </motion.button>

          <AnimatePresence>
            {showNotifications && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 mt-2 w-80 glass-card p-4 shadow-xl z-50 text-left"
                style={{ background: 'var(--surface)', border: '1px solid var(--glass-border)' }}
                role="dialog"
                aria-label="Notification list"
              >
                <div className="flex justify-between items-center mb-3 pb-2 border-b border-[var(--glass-border)]">
                  <span className="font-bold text-xs text-[var(--ink)]">Notifications</span>
                  <button
                    onClick={() => setNotifications([])}
                    className="text-[10px] text-[var(--ink-subtle)] hover:text-red-500 transition-colors cursor-pointer"
                  >
                    Clear all
                  </button>
                </div>
                {notifications.length === 0 ? (
                  <p className="text-xs text-[var(--ink-subtle)] text-center py-6">No new notifications</p>
                ) : (
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {notifications.map(n => (
                      <div
                        key={n.id}
                        className={`p-2.5 rounded-lg text-xs leading-relaxed border transition-colors flex items-start gap-2
                          ${n.unread
                            ? 'bg-[rgba(30,111,74,0.04)] border-[rgba(30,111,74,0.12)] text-[var(--ink)]'
                            : 'bg-[var(--surface)] border-[var(--glass-border)] text-[var(--ink-muted)]'
                          }`}
                      >
                        {n.unread && (
                          <span className="w-1.5 h-1.5 rounded-full bg-[var(--leaf)] flex-shrink-0 mt-1.5" />
                        )}
                        <p className="flex-1">{n.text}</p>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* User avatar */}
        <div
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[var(--glass-border)] bg-[var(--surface)] cursor-pointer hover:bg-[var(--accent)] transition-colors"
          role="button"
          tabIndex={0}
          aria-label={`User menu for ${displayName}`}
          onKeyDown={(e) => { if (e.key === 'Enter') {} }}
        >
          {user?.user_metadata?.avatar_url ? (
            <img
              src={user.user_metadata.avatar_url}
              alt={displayName}
              className="w-7 h-7 rounded-full object-cover"
            />
          ) : (
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[var(--leaf)] to-[var(--forest)] flex items-center justify-center">
              <span className="text-xs font-bold text-white">{initials}</span>
            </div>
          )}
          <span className="text-sm font-medium text-[var(--ink)] hidden sm:block">{displayName}</span>
        </div>
      </div>
    </header>
  )
}
