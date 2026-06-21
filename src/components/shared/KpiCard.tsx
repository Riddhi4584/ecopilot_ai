import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { ExplainPanel } from '#/components/shared/ExplainPanel'
import type { ExplanationRecord } from '#/lib/carbon/explainability'
import { fadeInUp } from '#/lib/design-tokens'

interface KpiCardProps {
  title: string
  value: string | number
  unit?: string
  delta?: number
  deltaLabel?: string
  icon?: React.ReactNode
  explanation?: ExplanationRecord
  colorClass?: string
  loading?: boolean
  className?: string
}

/**
 * KPI card for the Dashboard and Executive Summary.
 * Shows value, delta trend, and optional ExplainPanel.
 */
export function KpiCard({
  title,
  value,
  unit,
  delta,
  deltaLabel,
  icon,
  explanation,
  colorClass = 'bg-gradient-to-br from-[var(--leaf)] to-[var(--forest)]',
  loading = false,
  className = '',
}: KpiCardProps) {
  const isPositiveDelta = delta !== undefined && delta > 0
  const isNegativeDelta = delta !== undefined && delta < 0

  if (loading) {
    return (
      <div className={`kpi-card p-5 ${className}`} aria-busy="true" aria-label={`${title} loading`}>
        <div className="skeleton h-4 w-24 mb-3" />
        <div className="skeleton h-8 w-20 mb-2" />
        <div className="skeleton h-3 w-16" />
      </div>
    )
  }

  return (
    <motion.div
      variants={fadeInUp}
      initial="hidden"
      animate="visible"
      className={`kpi-card p-5 ${className}`}
      role="article"
      aria-label={`${title}: ${value}${unit ? ' ' + unit : ''}`}
    >
      <div className="flex items-start justify-between mb-3">
        <p className="text-xs font-semibold text-[var(--ink-subtle)] uppercase tracking-wider">{title}</p>
        {icon && (
          <div className={`w-9 h-9 rounded-xl ${colorClass} flex items-center justify-center shadow-sm`} aria-hidden="true">
            {icon}
          </div>
        )}
      </div>

      <div className="mb-1">
        <span className="text-2xl font-bold text-[var(--ink)]">{value}</span>
        {unit && <span className="text-sm text-[var(--ink-subtle)] ml-1">{unit}</span>}
      </div>

      {delta !== undefined && (
        <div
          className={`flex items-center gap-1 text-xs font-semibold ${
            isNegativeDelta ? 'text-green-600' : isPositiveDelta ? 'text-red-500' : 'text-[var(--ink-subtle)]'
          }`}
          aria-label={`Change: ${delta > 0 ? '+' : ''}${delta} ${deltaLabel ?? ''}`}
        >
          {isPositiveDelta && <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />}
          {isNegativeDelta && <TrendingDown className="w-3.5 h-3.5" aria-hidden="true" />}
          {delta === 0 && <Minus className="w-3.5 h-3.5" aria-hidden="true" />}
          <span>{delta > 0 ? '+' : ''}{delta} {deltaLabel}</span>
        </div>
      )}

      {explanation && (
        <ExplainPanel explanation={explanation} className="mt-3" />
      )}
    </motion.div>
  )
}
