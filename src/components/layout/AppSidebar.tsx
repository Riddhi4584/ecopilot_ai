import React from 'react'
import { Link, useRouterState } from '@tanstack/react-router'
import {
  LayoutDashboard,
  BarChart3,
  Bot,
  Sliders,
  GitBranch,
  Target,
  Users,
  Settings,
  Leaf,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { supabase } from '#/lib/supabase'

const navItems = [
  { to: '/dashboard',  label: 'Dashboard',    icon: LayoutDashboard,  badge: null },
  { to: '/analytics',  label: 'Analytics',    icon: BarChart3,         badge: null },
  { to: '/coach',      label: 'AI Coach',     icon: Bot,               badge: 'AI' },
  { to: '/simulator',  label: 'Simulator',    icon: Sliders,           badge: null },
  { to: '/twin',       label: 'Carbon Twin',  icon: GitBranch,         badge: null },
  { to: '/goals',      label: 'Goals',        icon: Target,            badge: null },
  { to: '/community',  label: 'Community',    icon: Users,             badge: null },
  { to: '/settings',   label: 'Settings',     icon: Settings,          badge: null },
]

export function AppSidebar() {
  const [collapsed, setCollapsed] = React.useState(false)
  const routerState = useRouterState()
  const currentPath = routerState.location.pathname

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    window.location.href = '/'
  }

  return (
    <motion.nav
      animate={{ width: collapsed ? 72 : 240 }}
      transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="sidebar-nav flex flex-col h-screen sticky top-0 overflow-hidden z-40"
      aria-label="Main navigation"
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-[rgba(167,228,181,0.1)]">
        <div className="w-8 h-8 rounded-lg bg-[var(--mint)] flex items-center justify-center flex-shrink-0">
          <Leaf className="w-4 h-4 text-[var(--forest)]" />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.15 }}
            >
              <p className="font-serif text-[var(--mint)] font-semibold text-sm leading-tight">EcoPilot</p>
              <p className="text-[rgba(167,228,181,0.5)] text-xs">AI Platform</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Nav items */}
      <div className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
        {navItems.map(({ to, label, icon: Icon, badge }) => {
          const isActive = currentPath.startsWith(to)
          return (
            <Link
              key={to}
              to={to}
              className={`sidebar-link ${isActive ? 'is-active' : ''}`}
              aria-current={isActive ? 'page' : undefined}
              aria-label={collapsed ? label : undefined}
            >
              <Icon className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
              <AnimatePresence>
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.12 }}
                    className="flex-1"
                  >
                    {label}
                  </motion.span>
                )}
              </AnimatePresence>
              {badge && !collapsed && (
                <span className="text-[10px] font-bold bg-[var(--mint)] text-[var(--forest)] px-1.5 py-0.5 rounded-full">
                  {badge}
                </span>
              )}
            </Link>
          )
        })}
      </div>

      {/* Footer: Sign out */}
      <div className="px-2 pb-4 border-t border-[rgba(167,228,181,0.1)] pt-4 space-y-1">
        <button
          onClick={handleSignOut}
          className="sidebar-link w-full text-left text-red-300 hover:text-red-200 hover:bg-red-500/10"
          aria-label="Sign out"
        >
          <LogOut className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
          <AnimatePresence>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.12 }}
              >
                Sign Out
              </motion.span>
            )}
          </AnimatePresence>
        </button>

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(c => !c)}
          className="sidebar-link w-full justify-center"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!collapsed}
        >
          {collapsed
            ? <ChevronRight className="w-4 h-4" aria-hidden="true" />
            : <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          }
        </button>
      </div>
    </motion.nav>
  )
}
