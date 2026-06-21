import { motion } from 'framer-motion'
import { ArrowRight, RefreshCw, Sparkles } from 'lucide-react'
import { Link } from '@tanstack/react-router'
import type { ExecutiveSummary } from '#/lib/executive-summary/generateSummary'
import { fadeInUp } from '#/lib/design-tokens'

interface ExecutiveSummaryCardProps {
  summary: ExecutiveSummary | null
  loading?: boolean
  onRefresh?: () => void
}

const STATUS_CLASSES: Record<string, string> = {
  excellent:        'status-excellent',
  'on-track':       'status-on-track',
  'needs-attention':'status-needs-attention',
  critical:         'status-critical',
}

/**
 * Executive Summary Card — the "hero" card shown at the top of
 * Dashboard and Analytics pages. Auto-derived from live data.
 */
export function ExecutiveSummaryCard({ summary, loading = false, onRefresh }: ExecutiveSummaryCardProps) {
  if (loading) {
    return (
      <div
        className="glass-card p-6 mb-6"
        role="status"
        aria-label="Loading executive summary"
        aria-busy="true"
      >
        <div className="skeleton h-5 w-48 mb-4" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="skeleton h-3 w-20" />
              <div className="skeleton h-7 w-16" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (!summary) return null

  const statusClass = STATUS_CLASSES[summary.status] ?? 'status-on-track'

  const stats = [
    {
      label: 'Biggest Emission Source',
      value: summary.biggestSource,
      icon: '🏭',
    },
    {
      label: 'Potential Annual Reduction',
      value: `${summary.potentialAnnualReductionKg.toFixed(0)} kg CO₂`,
      icon: '📉',
    },
    {
      label: 'Estimated Annual Savings',
      value: `₹${summary.estimatedAnnualSavingsINR.toLocaleString('en-IN')}`,
      icon: '💰',
    },
    {
      label: 'Score vs Last Month',
      value: summary.scoreVsLastMonth === 0
        ? 'No change'
        : `${summary.scoreVsLastMonth > 0 ? '+' : ''}${summary.scoreVsLastMonth} pts`,
      icon: summary.scoreVsLastMonth > 0 ? '📈' : summary.scoreVsLastMonth < 0 ? '📉' : '➡️',
    },
  ]

  return (
    <motion.div
      variants={fadeInUp}
      initial="hidden"
      animate="visible"
      className="glass-card p-6 mb-6"
      role="region"
      aria-label="Executive sustainability summary"
    >
      {/* Header row */}
      <div className="flex items-center justify-between flex-wrap gap-3 mb-5">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--leaf)] to-[var(--forest)] flex items-center justify-center shadow-md"
            aria-hidden="true"
          >
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[var(--ink)]">Sustainability Overview</h2>
            <p className="text-xs text-[var(--ink-subtle)]">
              Updated {summary.generatedAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span
            className={`status-pill ${statusClass}`}
            aria-label={`Sustainability status: ${summary.statusLabel}`}
          >
            {summary.statusLabel}
          </span>

          {onRefresh && (
            <button
              onClick={onRefresh}
              className="p-2 rounded-xl border border-[var(--glass-border)] bg-[var(--surface)] hover:bg-[var(--accent)] transition-colors"
              aria-label="Refresh executive summary"
            >
              <RefreshCw className="w-4 h-4 text-[var(--ink-muted)]" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Status description */}
      <p className="text-sm text-[var(--ink-muted)] mb-5 leading-relaxed">
        {summary.statusDescription}
      </p>

      {/* 4 stat blocks */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-5">
        {stats.map(({ label, value, icon }) => (
          <div
            key={label}
            className="bg-[var(--surface)] rounded-xl p-3.5 border border-[var(--glass-border)]"
            role="group"
            aria-label={label}
          >
            <div className="text-xl mb-1" aria-hidden="true">{icon}</div>
            <p className="text-[10px] font-bold text-[var(--ink-subtle)] uppercase tracking-wider mb-1">{label}</p>
            <p className="text-sm font-bold text-[var(--ink)] leading-tight">{value}</p>
          </div>
        ))}
      </div>

      {/* Recommended action */}
      <div className="flex items-start gap-3 bg-gradient-to-r from-[rgba(30,111,74,0.08)] to-transparent rounded-xl p-4 border border-[rgba(30,111,74,0.12)]">
        <div className="text-lg flex-shrink-0" aria-hidden="true">💡</div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-bold text-[var(--leaf)] uppercase tracking-wider mb-1">Recommended Next Action</p>
          <p className="text-sm text-[var(--ink-muted)] leading-relaxed">{summary.recommendedNextAction}</p>
        </div>
        <Link
          to="/coach"
          className="flex-shrink-0 flex items-center gap-1 text-xs font-semibold text-[var(--leaf)] hover:text-[var(--leaf-light)] transition-colors"
          aria-label="Go to AI Coach for personalized recommendations"
        >
          AI Coach
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>
    </motion.div>
  )
}
