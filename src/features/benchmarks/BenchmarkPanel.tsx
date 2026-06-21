import { motion } from 'framer-motion'
import { TrendingDown, TrendingUp, AlertCircle } from 'lucide-react'
import type { BenchmarkComparison } from '#/lib/benchmarks/compare'
import { BENCHMARKS } from '#/lib/benchmarks/data'
import { fadeInUp } from '#/lib/design-tokens'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, Cell,
} from 'recharts'

interface BenchmarkPanelProps {
  comparison: BenchmarkComparison
  userAnnualKg: number
  className?: string
}

/**
 * Benchmark comparison panel:
 * - Bar chart: user vs 5 reference profiles
 * - Percentage badges (better/worse)
 * - Top 3 improvement opportunities
 */
export function BenchmarkPanel({ comparison, userAnnualKg, className = '' }: BenchmarkPanelProps) {
  const chartData = [
    { name: 'You', kg: userAnnualKg, isUser: true },
    { name: 'Eco ✓', kg: BENCHMARKS.ecoConscious.annualKg, isUser: false },
    { name: 'India Avg', kg: BENCHMARKS.averageIndian.annualKg, isUser: false },
    { name: 'Urban', kg: BENCHMARKS.regionalAverage.annualKg, isUser: false },
    { name: 'Paris 1.5°', kg: BENCHMARKS.parisTarget.annualKg, isUser: false },
    { name: 'World', kg: BENCHMARKS.globalAverage.annualKg, isUser: false },
  ]

  const diffs = [
    { label: 'vs Eco-Conscious', diff: comparison.vsEcoConscious },
    { label: 'vs India Avg', diff: comparison.vsAverageIndian },
    { label: 'vs Urban Avg', diff: comparison.vsRegional },
    { label: 'vs Paris Target', diff: comparison.vsParisTarget },
    { label: 'vs Global', diff: comparison.vsGlobal },
  ]

  return (
    <motion.section
      variants={fadeInUp}
      initial="hidden"
      animate="visible"
      className={`glass-card p-6 ${className}`}
      aria-labelledby="benchmark-heading"
    >
      <h2 id="benchmark-heading" className="font-bold text-[var(--ink)] text-base mb-1">
        Sustainability Benchmarking
      </h2>
      <p className="text-xs text-[var(--ink-subtle)] mb-5">
        How your footprint compares to global and India-specific reference profiles
      </p>

      {/* Bar chart */}
      <div className="h-52 mb-6" role="img" aria-label="Benchmark comparison bar chart">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 4, right: 8, left: 0, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(30,111,74,0.08)" />
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} unit=" kg" width={60} />
            <Tooltip
              contentStyle={{ borderRadius: '0.75rem', border: '1px solid rgba(30,111,74,0.12)', fontSize: 12 }}
              formatter={(v: number) => [`${v.toLocaleString()} kg CO₂/yr`, 'Annual Emissions']}
            />
            <ReferenceLine
              y={1000}
              stroke="#8B5CF6"
              strokeDasharray="4 4"
              label={{ value: 'Paris 1.5°C', position: 'insideTopRight', fontSize: 10, fill: '#8B5CF6' }}
            />
            <Bar dataKey="kg" radius={[6, 6, 0, 0]} maxBarSize={56}>
              {chartData.map((entry, index) => (
                <Cell
                  key={index}
                  fill={entry.isUser ? '#1E6F4A' : '#C8EED2'}
                  stroke={entry.isUser ? '#0B3D2E' : '#A7E4B5'}
                  strokeWidth={1}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Diff pills */}
      <div className="flex flex-wrap gap-2 mb-6" aria-label="Benchmark comparisons">
        {diffs.map(({ label, diff }) => (
          <span
            key={label}
            className={`text-xs font-semibold px-3 py-1.5 rounded-full flex items-center gap-1.5 ${
              diff.betterOrWorse === 'better'
                ? 'benchmark-better'
                : diff.betterOrWorse === 'worse'
                ? 'benchmark-worse'
                : 'bg-gray-100 text-gray-600 border border-gray-200'
            }`}
            aria-label={`${label}: ${diff.betterOrWorse === 'better' ? 'better by' : diff.betterOrWorse === 'worse' ? 'worse by' : 'equal'} ${Math.abs(diff.diffPercent)}%`}
          >
            {diff.betterOrWorse === 'better'
              ? <TrendingDown className="w-3 h-3" aria-hidden="true" />
              : diff.betterOrWorse === 'worse'
              ? <TrendingUp className="w-3 h-3" aria-hidden="true" />
              : null
            }
            {label}: {diff.betterOrWorse === 'better' ? '↓' : diff.betterOrWorse === 'worse' ? '↑' : '~'}
            {Math.abs(diff.diffPercent)}%
          </span>
        ))}
      </div>

      {/* Improvement opportunities */}
      {comparison.improvementOpportunities.length > 0 && (
        <div aria-labelledby="improvement-heading">
          <h3 id="improvement-heading" className="text-xs font-bold text-[var(--ink-subtle)] uppercase tracking-wider mb-3 flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
            Top Improvement Opportunities
          </h3>
          <div className="space-y-3">
            {comparison.improvementOpportunities.map((op) => (
              <div
                key={op.category}
                className="flex items-start gap-3 p-3 rounded-xl bg-[var(--surface)] border border-[var(--glass-border)]"
                role="listitem"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-semibold text-[var(--ink)]">{op.label}</span>
                    <span className="text-xs font-bold text-red-600 ml-2">
                      {op.potentialSavingPercent}% reducible
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <div className="flex-1 h-2 rounded-full bg-[var(--mint-light)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[var(--leaf)] to-[var(--forest)]"
                        style={{ width: `${Math.min(100, op.potentialSavingPercent)}%` }}
                        role="progressbar"
                        aria-valuenow={op.potentialSavingPercent}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`${op.potentialSavingPercent}% reduction potential`}
                      />
                    </div>
                    <span className="text-xs text-[var(--leaf)] font-semibold whitespace-nowrap">
                      ↓ {op.potentialSavingKg.toFixed(0)} kg/yr
                    </span>
                  </div>
                  <p className="text-xs text-[var(--ink-subtle)] leading-relaxed">{op.tip}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.section>
  )
}
