import React from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { motion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import {
  Leaf, Zap, ShoppingBag, Car, Trash2,
  Bot, ArrowRight, Target, Calculator, BarChart3,
} from 'lucide-react'
import { supabase } from '#/lib/supabase'
import { calculateTotal } from '#/lib/carbon/total'
import { calculateScore } from '#/lib/carbon/score'
import { compareToBenchmarks } from '#/lib/benchmarks/compare'
import { generateExecutiveSummary } from '#/lib/executive-summary/generateSummary'
import { KpiCard } from '#/components/shared/KpiCard'
import { ExecutiveSummaryCard } from '#/components/shared/ExecutiveSummaryCard'
import { EmptyState, SkeletonCard } from '#/components/shared/StateComponents'
import { BenchmarkPanel } from '#/features/benchmarks/BenchmarkPanel'
import { staggerContainer, fadeInUp, colors } from '#/lib/design-tokens'

export const Route = createFileRoute('/_authenticated/dashboard')({
  component: DashboardPage,
  head: () => ({ meta: [{ title: 'Dashboard – EcoPilot AI' }] }),
})

function useDashboardData() {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const [inputsRes, recordsRes, scoreRes, insightsRes] = await Promise.all([
        supabase.from('lifestyle_inputs').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(1),
        supabase.from('carbon_records').select('*').eq('user_id', user.id).order('period_start', { ascending: false }).limit(2),
        supabase.from('score_history').select('*').eq('user_id', user.id).order('computed_at', { ascending: false }).limit(2),
        supabase.from('ai_insights').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(3),
      ])

      const latestInput = inputsRes.data?.[0]
      const latestRecord = recordsRes.data?.[0]
      const prevRecord = recordsRes.data?.[1]
      const latestScore = scoreRes.data?.[0]
      const prevScore = scoreRes.data?.[1]

      let breakdown = null
      let score = null
      let benchmark = null
      let summary = null

      if (latestInput) {
        breakdown = calculateTotal({
          transport: latestInput.transport as any,
          electricity: latestInput.electricity as any,
          food: latestInput.food as any,
          shopping: latestInput.shopping as any,
          waste: latestInput.waste as any,
        })
        score = calculateScore({
          transportAnnualKg: breakdown.transport.annualKg,
          electricityAnnualKg: breakdown.electricity.annualKg,
          foodAnnualKg: breakdown.food.annualKg,
          shoppingAnnualKg: breakdown.shopping.annualKg,
          wasteAnnualKg: breakdown.waste.annualKg,
        })
        benchmark = compareToBenchmarks(breakdown.totalAnnualKg, breakdown)
        const lastAiAction = insightsRes.data?.[0]?.payload
          ? (insightsRes.data[0].payload as any).topActions?.[0]?.action
          : undefined
        summary = generateExecutiveSummary(breakdown, score, benchmark, prevScore?.score, lastAiAction)
      }

      return {
        breakdown,
        score,
        benchmark,
        summary,
        latestRecord,
        prevRecord,
        latestScore,
        prevScore,
        insights: insightsRes.data ?? [],
        hasData: !!latestInput,
      }
    },
    staleTime: 1000 * 60 * 2, // 2 minutes
  })
}

function DashboardPage() {
  const { data, isLoading, error, refetch } = useDashboardData()

  const kpiItems = data?.breakdown ? [
    {
      title: 'Monthly CO₂',
      value: data.breakdown.totalMonthlyKg.toFixed(1),
      unit: 'kg CO₂',
      delta: data.prevRecord
        ? parseFloat((data.breakdown.totalMonthlyKg - data.prevRecord.total_kg).toFixed(1))
        : undefined,
      deltaLabel: 'vs last month',
      icon: <Leaf className="w-5 h-5 text-white" />,
      explanation: {
        formula: `Transport + Electricity + Food + Shopping + Waste = ${data.breakdown.totalMonthlyKg.toFixed(2)} kg/month`,
        factor: 'Weighted sum of all 5 category calculations',
        factorSource: 'IPCC AR6, CEA India, Poore & Nemecek 2018, World Bank',
        category: 'Total Carbon Footprint',
        whyItMatters: 'This is your monthly carbon footprint from all lifestyle sources. The Indian average is ~150 kg/month (1.8t/year).',
      },
    },
    {
      title: 'Sustainability Score',
      value: data.score?.score.toFixed(0) ?? '-',
      unit: `/ 100 · ${data.score?.tier ?? ''}`,
      delta: data.prevScore
        ? parseFloat((data.score!.score - data.prevScore.score).toFixed(1))
        : undefined,
      deltaLabel: 'vs last month',
      icon: <Zap className="w-5 h-5 text-white" />,
      explanation: data.score?.explanation,
      colorClass: 'bg-gradient-to-br from-amber-400 to-amber-600',
    },
    {
      title: 'Top Emission Source',
      value: data.breakdown.topCategory.charAt(0).toUpperCase() + data.breakdown.topCategory.slice(1),
      unit: `${data.breakdown.shares[data.breakdown.topCategory]}% of total`,
      icon: <BarChart3 className="w-5 h-5 text-white" />,
      explanation: {
        formula: `${data.breakdown.topCategory} = ${data.breakdown[data.breakdown.topCategory as keyof typeof data.breakdown]?.monthlyKg?.toFixed?.(2)} kg/month`,
        factor: 'Highest share among 5 emission categories',
        factorSource: 'Derived from lifestyle inputs',
        category: `Top Source: ${data.breakdown.topCategory}`,
        whyItMatters: 'Focusing on your largest emission source gives the highest return on effort.',
      },
      colorClass: 'bg-gradient-to-br from-rose-400 to-rose-600',
    },
    {
      title: 'Annual CO₂',
      value: (data.breakdown.totalAnnualKg / 1000).toFixed(2),
      unit: 't CO₂/yr',
      icon: <Target className="w-5 h-5 text-white" />,
      explanation: {
        formula: `${data.breakdown.totalMonthlyKg.toFixed(2)} kg/month × 12 = ${data.breakdown.totalAnnualKg.toFixed(0)} kg/year`,
        factor: 'Monthly total × 12 months',
        factorSource: 'Internal calculation from monthly inputs',
        category: 'Annual Carbon Footprint',
        whyItMatters: 'Annual footprint lets you compare against per-capita benchmarks. Indian average is 1.8t, global average is 4.7t.',
      },
      colorClass: 'bg-gradient-to-br from-blue-400 to-blue-600',
    },
  ] : []

  const QUICK_ACTIONS = [
    { to: '/coach', icon: Bot, label: 'Analyze with AI', desc: 'Get personalized recommendations', color: 'from-blue-500 to-blue-700' },
    { to: '/onboarding', icon: Calculator, label: 'Update Inputs', desc: 'Refresh your lifestyle data', color: 'from-[var(--leaf)] to-[var(--forest)]' },
    { to: '/analytics', icon: BarChart3, label: 'View Analytics', desc: 'Deep-dive into 10+ charts', color: 'from-purple-500 to-purple-700' },
    { to: '/goals', icon: Target, label: 'Add a Goal', desc: 'Set and track reduction goals', color: 'from-amber-500 to-amber-700' },
  ]

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Page header */}
      <motion.div variants={fadeInUp} initial="hidden" animate="visible" className="mb-6">
        <h1 className="font-serif text-3xl text-[var(--forest)] mb-1">Dashboard</h1>
        <p className="text-sm text-[var(--ink-subtle)]">Your sustainability overview at a glance</p>
      </motion.div>

      {/* Executive Summary Card */}
      <ExecutiveSummaryCard
        summary={data?.summary ?? null}
        loading={isLoading}
        onRefresh={refetch}
      />

      {/* No data state */}
      {!isLoading && !data?.hasData && (
        <EmptyState
          title="No lifestyle data yet"
          description="Complete the onboarding questionnaire to see your carbon footprint dashboard."
          action={
            <Link
              to="/onboarding"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[var(--leaf)] to-[var(--forest)] text-white font-semibold text-sm shadow-md"
            >
              Start Onboarding
              <ArrowRight className="w-4 h-4" />
            </Link>
          }
        />
      )}

      {/* KPI Cards */}
      {(isLoading || data?.hasData) && (
        <motion.div
          variants={staggerContainer(0.07)}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-6"
          role="region"
          aria-label="Key performance indicators"
        >
          {isLoading
            ? [...Array(4)].map((_, i) => <SkeletonCard key={i} />)
            : kpiItems.map((kpi) => (
                <KpiCard key={kpi.title} {...kpi} loading={false} />
              ))
          }
        </motion.div>
      )}

      {/* Benchmark Panel */}
      {data?.benchmark && data.breakdown && (
        <BenchmarkPanel
          comparison={data.benchmark}
          userAnnualKg={data.breakdown.totalAnnualKg}
          className="mb-6"
        />
      )}

      {/* Quick Actions */}
      <motion.section
        variants={staggerContainer(0.06)}
        initial="hidden"
        animate="visible"
        aria-labelledby="quick-actions-heading"
        className="mb-6"
      >
        <h2 id="quick-actions-heading" className="font-semibold text-[var(--ink)] text-base mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {QUICK_ACTIONS.map(({ to, icon: Icon, label, desc, color }) => (
            <motion.div key={to} variants={scaleIn}>
              <Link
                to={to}
                className="glass-card p-4 block hover:no-underline group"
                aria-label={`${label}: ${desc}`}
              >
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-3 shadow-sm group-hover:scale-105 transition-transform`} aria-hidden="true">
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <p className="font-semibold text-sm text-[var(--ink)] mb-0.5">{label}</p>
                <p className="text-xs text-[var(--ink-subtle)]">{desc}</p>
              </Link>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* Recent AI Insights */}
      {(data?.insights?.length ?? 0) > 0 && (
        <section aria-labelledby="ai-insights-heading">
          <div className="flex items-center justify-between mb-4">
            <h2 id="ai-insights-heading" className="font-semibold text-[var(--ink)] text-base">Recent AI Insights</h2>
            <Link to="/coach" className="text-xs text-[var(--leaf)] font-semibold hover:underline">
              View all →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {data!.insights.slice(0, 3).map((insight, i) => {
              const payload = insight.payload as any
              return (
                <motion.article
                  key={insight.id}
                  variants={fadeInUp}
                  initial="hidden"
                  animate="visible"
                  transition={{ delay: i * 0.08 }}
                  className="glass-card p-4"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Bot className="w-4 h-4 text-[var(--leaf)]" aria-hidden="true" />
                    <span className="text-xs font-bold text-[var(--leaf)] uppercase tracking-wide">AI Insight</span>
                    <span className="ml-auto text-[10px] text-[var(--ink-subtle)]">
                      {new Date(insight.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </span>
                  </div>
                  <p className="text-sm text-[var(--ink-muted)] leading-relaxed line-clamp-3">
                    {payload?.emissionAnalysis ?? 'AI analysis available'}
                  </p>
                  {payload?.estimatedCO2Saved && (
                    <p className="text-xs font-semibold text-green-600 mt-2">
                      ↓ {payload.estimatedCO2Saved} kg CO₂ potential
                    </p>
                  )}
                </motion.article>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}

// Fix missing import
import { scaleIn } from '#/lib/design-tokens'
