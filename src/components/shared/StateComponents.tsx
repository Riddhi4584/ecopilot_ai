import { PackageOpen } from 'lucide-react'
import { motion } from 'framer-motion'

interface EmptyStateProps {
  title: string
  description: string
  icon?: React.ReactNode
  action?: React.ReactNode
  className?: string
}

export function EmptyState({ title, description, icon, action, className = '' }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`flex flex-col items-center justify-center text-center py-16 px-8 ${className}`}
      role="status"
      aria-label={`Empty state: ${title}`}
    >
      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[var(--mint-soft)] to-[var(--mint-light)] flex items-center justify-center mb-4 shadow-sm" aria-hidden="true">
        {icon ?? <PackageOpen className="w-8 h-8 text-[var(--leaf)]" />}
      </div>
      <h3 className="text-base font-semibold text-[var(--ink)] mb-2">{title}</h3>
      <p className="text-sm text-[var(--ink-subtle)] max-w-sm leading-relaxed mb-5">{description}</p>
      {action}
    </motion.div>
  )
}

interface SkeletonCardProps {
  lines?: number
  className?: string
  hasChart?: boolean
}

export function SkeletonCard({ lines = 3, className = '', hasChart = false }: SkeletonCardProps) {
  return (
    <div className={`kpi-card p-5 ${className}`} aria-busy="true" aria-label="Loading content">
      <div className="skeleton h-3 w-28 mb-4" />
      {hasChart && <div className="skeleton h-40 w-full mb-4" />}
      {[...Array(lines)].map((_, i) => (
        <div key={i} className={`skeleton h-3 mb-2 ${i === lines - 1 ? 'w-2/3' : 'w-full'}`} />
      ))}
    </div>
  )
}

interface ErrorCardProps {
  title?: string
  message: string
  onRetry?: () => void
}

export function ErrorCard({ title = 'Error loading data', message, onRetry }: ErrorCardProps) {
  return (
    <div
      className="kpi-card p-5 border-red-200 bg-red-50/50"
      role="alert"
      aria-live="polite"
    >
      <div className="flex items-start gap-3">
        <div className="text-2xl" aria-hidden="true">⚠️</div>
        <div>
          <p className="font-semibold text-red-700 text-sm mb-1">{title}</p>
          <p className="text-xs text-red-600 leading-relaxed">{message}</p>
          {onRetry && (
            <button
              onClick={onRetry}
              className="mt-3 text-xs font-semibold text-red-600 hover:text-red-700 underline"
            >
              Try again
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
