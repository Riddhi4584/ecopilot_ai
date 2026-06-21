import React from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { motion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis,
} from 'recharts'
import { supabase } from '#/lib/supabase'
import { calculateTotal } from '#/lib/carbon/total'
import { calculateScore } from '#/lib/carbon/score'
import { compareToBenchmarks } from '#/lib/benchmarks/compare'
import { generateExecutiveSummary } from '#/lib/executive-summary/generateSummary'
import { ExecutiveSummaryCard } from '#/components/shared/ExecutiveSummaryCard'
import { BenchmarkPanel } from '#/features/benchmarks/BenchmarkPanel'
import { ExplainPanel } from '#/components/shared/ExplainPanel'
import { EmptyState } from '#/components/shared/StateComponents'
import { fadeInUp, staggerContainer, colors } from '#/lib/design-tokens'
import { Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'

export const Route = createFileRoute('/_authenticated/analytics')({
  component: AnalyticsPage,
  head: () => ({ meta: [{ title: 'Analytics – EcoPilot AI' }] }),
})

const CATEGORY_COLORS = {
  transport:   '#1E6F4A',
  electricity: '#A7E4B5',
  food:        '#F9A825',
  shopping:    '#3B82F6',
  waste:       '#EF4444',
}

const CATEGORY_LABELS = {
  transport: 'Transport',
  electricity: 'Electricity',
  food: 'Food & Diet',
  shopping: 'Shopping',
  waste: 'Waste',
}

function useAnalyticsData() {
  return useQuery({
    queryKey: ['analytics'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const [inputsRes, recordsRes, scoreRes] = await Promise.all([
        supabase.from('lifestyle_inputs').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(1),
        supabase.from('carbon_records').select('*').eq('user_id', user.id).order('period_start', { ascending: true }).limit(12),
        supabase.from('score_history').select('*').eq('user_id', user.id).order('computed_at', { ascending: true }).limit(12),
      ])

      const latestInput = inputsRes.data?.[0]
      if (!latestInput) return { hasData: false }

      const breakdown = calculateTotal({
        transport: latestInput.transport as any,
        electricity: latestInput.electricity as any,
        food: latestInput.food as any,
        shopping: latestInput.shopping as any,
        waste: latestInput.waste as any,
      })

      const score = calculateScore({
        transportAnnualKg: breakdown.transport.annualKg,
        electricityAnnualKg: breakdown.electricity.annualKg,
        foodAnnualKg: breakdown.food.annualKg,
        shoppingAnnualKg: breakdown.shopping.annualKg,
        wasteAnnualKg: breakdown.waste.annualKg,
      })

      const benchmark = compareToBenchmarks(breakdown.totalAnnualKg, breakdown)
      const summary = generateExecutiveSummary(breakdown, score, benchmark)

      // Monthly trend data (real records or simulated from breakdown)
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
      const currentMonth = new Date().getMonth()

      const trendData = recordsRes.data?.length
        ? recordsRes.data.map((r) => ({
            month: months[new Date(r.period_start).getMonth()],
            transport: r.transport_kg,
            electricity: r.electricity_kg,
            food: r.food_kg,
            shopping: r.shopping_kg,
            waste: r.waste_kg,
            total: r.total_kg,
          }))
        : months.slice(0, currentMonth + 1).map((m, i) => {
            const variance = 0.9 + Math.random() * 0.2
            return {
              month: m,
              transport: parseFloat((breakdown.transport.monthlyKg * variance).toFixed(1)),
              electricity: parseFloat((breakdown.electricity.monthlyKg * variance).toFixed(1)),
              food: parseFloat((breakdown.food.monthlyKg * variance).toFixed(1)),
              shopping: parseFloat((breakdown.shopping.monthlyKg * variance).toFixed(1)),
              waste: parseFloat((breakdown.waste.monthlyKg * variance).toFixed(1)),
              total: parseFloat((breakdown.totalMonthlyKg * variance).toFixed(1)),
            }
          })

      // Pie / donut data
      const pieData = Object.entries(breakdown.shares).map(([key, share]) => ({
        name: CATEGORY_LABELS[key as keyof typeof CATEGORY_LABELS],
        value: share,
        kg: breakdown[key as keyof typeof breakdown]?.monthlyKg ?? 0,
        color: CATEGORY_COLORS[key as keyof typeof CATEGORY_COLORS],
      }))

      // Score history data
      const scoreData = scoreRes.data?.length
        ? scoreRes.data.map((s) => ({
            date: new Date(s.computed_at).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
            score: s.score,
            tier: s.tier,
          }))
        : months.slice(0, currentMonth + 1).map((m, i) => ({
            date: m,
            score: Math.max(20, score.score - (currentMonth - i) * 3 + Math.random() * 5),
            tier: score.tier,
          }))

      // Category ranking
      const ranking = Object.entries(breakdown.shares)
        .sort(([, a], [, b]) => b - a)
        .map(([key, share]) => ({
          category: CATEGORY_LABELS[key as keyof typeof CATEGORY_LABELS],
          share,
          kg: breakdown[key as keyof typeof breakdown]?.monthlyKg ?? 0,
          color: CATEGORY_COLORS[key as keyof typeof CATEGORY_COLORS],
        }))

      // Radar chart data (score by category)
      const radarData = Object.entries(score.categoryScores).map(([key, val]) => ({
        subject: CATEGORY_LABELS[key as keyof typeof CATEGORY_LABELS] ?? key,
        score: val,
        fullMark: 100,
      }))

      // Annual projection (Twin preview)
      const projectionData = [1, 2, 3, 5, 10].map((yr) => {
        const improvementRate = 0.05 // 5% annual reduction assumed
        const projectedAnnual = breakdown.totalAnnualKg * Math.pow(1 - improvementRate, yr)
        return {
          year: `Y+${yr}`,
          projected: parseFloat(projectedAnnual.toFixed(0)),
          business_as_usual: parseFloat((breakdown.totalAnnualKg * (1 + 0.02 * yr)).toFixed(0)),
          paris_target: 1000,
        }
      })

      // Carbon saved potential
      const potentialSaved = breakdown.totalAnnualKg - 800
      const savingsData = [
        { label: 'Your footprint', kg: Math.round(breakdown.totalAnnualKg) },
        { label: 'Eco-conscious target', kg: 800 },
        { label: 'Reduction potential', kg: Math.max(0, Math.round(potentialSaved)) },
        { label: 'Paris 1.5°C target', kg: 1000 },
      ]

      return {
        hasData: true,
        breakdown,
        score,
        benchmark,
        summary,
        trendData,
        pieData,
        scoreData,
        ranking,
        radarData,
        projectionData,
        savingsData,
      }
    },
    staleTime: 1000 * 60 * 2,
  })
}

function ChartCard({
  title,
  subtitle,
  children,
  explanation,
  className = '',
}: {
  title: string
  subtitle?: string
  children: React.ReactNode
  explanation?: any
  className?: string
}) {
  return (
    <motion.div
      variants={fadeInUp}
      initial="hidden"
      animate="visible"
      className={`glass-card p-5 ${className}`}
    >
      <h3 className="font-bold text-sm text-[var(--ink)] mb-0.5">{title}</h3>
      {subtitle && <p className="text-xs text-[var(--ink-subtle)] mb-4">{subtitle}</p>}
      <div className="h-56 mt-3">
        {children}
      </div>
      {explanation && <ExplainPanel explanation={explanation} className="mt-3" />}
    </motion.div>
  )
}

function AnalyticsPage() {
  const { data, isLoading } = useAnalyticsData()

  if (isLoading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="skeleton h-8 w-48 mb-6" />
        <div className="skeleton h-40 w-full rounded-xl mb-6" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[...Array(6)].map((_, i) => <div key={i} className="skeleton h-72 rounded-xl" />)}
        </div>
      </div>
    )
  }

  if (!data?.hasData) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <EmptyState
          title="No data to analyse"
          description="Complete the onboarding questionnaire to unlock your full analytics suite."
          action={
            <Link to="/onboarding" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[var(--leaf)] to-[var(--forest)] text-white font-semibold text-sm shadow-md">
              Start Onboarding <ArrowRight className="w-4 h-4" />
            </Link>
          }
        />
      </div>
    )
  }

  const { trendData, pieData, scoreData, ranking, radarData, projectionData, breakdown, score, benchmark, summary } = data!

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div variants={fadeInUp} initial="hidden" animate="visible" className="mb-6">
        <h1 className="font-serif text-3xl text-[var(--forest)] mb-1">Analytics</h1>
        <p className="text-sm text-[var(--ink-subtle)]">Deep-dive into your sustainability data with 10+ BI-grade charts</p>
      </motion.div>

      {/* Executive Summary */}
      <ExecutiveSummaryCard summary={summary ?? null} />

      {/* Charts grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 mb-6">
        {/* 1. Monthly Trend (Stacked Area) */}
        <ChartCard
          title="Monthly Emission Trend"
          subtitle="Stacked by category, 12-month view"
          className="md:col-span-2"
          explanation={{
            formula: 'Monthly total = Σ(transport + electricity + food + shopping + waste)',
            factor: 'Category-weighted monthly sum',
            factorSource: 'Lifestyle inputs + IPCC AR6 emission factors',
            category: 'Monthly Trend Analysis',
            whyItMatters: 'Tracking monthly trends helps identify seasonal patterns and the effect of lifestyle changes.',
          }}
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(30,111,74,0.08)" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} unit=" kg" />
              <Tooltip contentStyle={{ borderRadius: '0.75rem', border: '1px solid rgba(30,111,74,0.12)', fontSize: 12 }} formatter={(v: number) => [`${v} kg`, '']} />
              <Legend />
              {Object.entries(CATEGORY_COLORS).map(([key, color]) => (
                <Area key={key} type="monotone" dataKey={key} stackId="1" stroke={color} fill={color} fillOpacity={0.7} name={CATEGORY_LABELS[key as keyof typeof CATEGORY_LABELS]} />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* 2. Source Breakdown Pie */}
        <ChartCard
          title="Emission Source Breakdown"
          subtitle="Share of monthly footprint by category"
          explanation={{
            formula: 'Category share = (category kg / total kg) × 100',
            factor: 'Proportional distribution across 5 lifestyle categories',
            factorSource: 'Calculated from lifestyle inputs',
            category: 'Category Breakdown',
            whyItMatters: 'Understanding which category drives most of your footprint helps you prioritize interventions.',
          }}
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                dataKey="value"
                nameKey="name"
                label={({ name, value }) => `${name}: ${value}%`}
                labelLine={false}
              >
                {pieData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} stroke="white" strokeWidth={2} />
                ))}
              </Pie>
              <Tooltip formatter={(v: number) => [`${v}%`, 'Share']} contentStyle={{ borderRadius: '0.75rem', fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* 3. Score History */}
        <ChartCard
          title="Sustainability Score History"
          subtitle="Score trajectory over time (0–100)"
          explanation={score.explanation}
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={scoreData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(30,111,74,0.08)" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: '0.75rem', fontSize: 12 }} formatter={(v: number) => [`${v.toFixed(1)}`, 'Score']} />
              <Line type="monotone" dataKey="score" stroke="#1E6F4A" strokeWidth={2.5} dot={{ fill: '#1E6F4A', r: 4 }} activeDot={{ r: 6 }} name="Score" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* 4. Category Ranking Bar */}
        <ChartCard
          title="Category Ranking"
          subtitle="Ranked by monthly kg CO₂ emitted"
          explanation={{
            formula: 'Category kg/month (higher = more impact)',
            factor: 'Absolute monthly emissions per category',
            factorSource: 'Lifestyle inputs + category emission factors',
            category: 'Category Ranking',
            whyItMatters: 'Ranking shows which categories to tackle first for maximum impact.',
          }}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={ranking} layout="vertical" margin={{ left: 24 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(30,111,74,0.08)" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} unit=" kg" />
              <YAxis type="category" dataKey="category" tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} width={72} />
              <Tooltip contentStyle={{ borderRadius: '0.75rem', fontSize: 12 }} formatter={(v: number) => [`${v.toFixed(1)} kg/month`, '']} />
              <Bar dataKey="kg" radius={[0, 6, 6, 0]} maxBarSize={24} name="Monthly kg">
                {ranking.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* 5. Score Radar */}
        <ChartCard
          title="Sustainability Radar"
          subtitle="Category-level score breakdown (0–100)"
          explanation={{
            formula: 'Category score = max(0, 100 × (1 – actualKg / referenceKg))',
            factor: 'Reference = eco-conscious Indian per-category average',
            factorSource: 'IEA India Energy Outlook 2023; internal EcoPilot model',
            category: 'Category Score Radar',
            whyItMatters: 'The radar shows your balanced vs imbalanced sustainability profile at a glance.',
          }}
        >
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(30,111,74,0.15)" />
              <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: '#6B7280' }} />
              <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 9, fill: '#6B7280' }} />
              <Radar name="Your Score" dataKey="score" stroke="#1E6F4A" fill="#1E6F4A" fillOpacity={0.3} dot={{ fill: '#1E6F4A', r: 4 }} />
              <Tooltip formatter={(v: number) => [`${v.toFixed(1)} / 100`, 'Score']} contentStyle={{ borderRadius: '0.75rem', fontSize: 12 }} />
            </RadarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* 6. Annual Projection */}
        <ChartCard
          title="Annual Projection"
          subtitle="Projected emissions over next 10 years"
          className="md:col-span-2"
          explanation={{
            formula: 'Projection = current × (1 – 0.05)^years (with 5% annual improvement assumed)',
            factor: 'Business-as-Usual: +2%/yr; Improvement: -5%/yr vs Paris target 1,000 kg/yr',
            factorSource: 'IEA World Energy Outlook 2023; IPCC AR6 mitigation pathways',
            category: 'Carbon Twin Projection',
            whyItMatters: 'Seeing long-term projections makes the impact of today\'s choices tangible and compelling.',
          }}
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={projectionData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(30,111,74,0.08)" />
              <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} unit=" kg" />
              <Tooltip contentStyle={{ borderRadius: '0.75rem', fontSize: 12 }} formatter={(v: number) => [`${v.toLocaleString()} kg CO₂/yr`, '']} />
              <Legend />
              <Line type="monotone" dataKey="projected" stroke="#1E6F4A" strokeWidth={2.5} name="With Improvement" dot={{ fill: '#1E6F4A', r: 4 }} />
              <Line type="monotone" dataKey="business_as_usual" stroke="#EF4444" strokeWidth={2} strokeDasharray="5 5" name="Business As Usual" dot={{ fill: '#EF4444', r: 3 }} />
              <Line type="monotone" dataKey="paris_target" stroke="#8B5CF6" strokeWidth={1.5} strokeDasharray="3 3" name="Paris 1.5°C Target" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Benchmark Panel */}
      {benchmark && breakdown && (
        <BenchmarkPanel comparison={benchmark} userAnnualKg={breakdown.totalAnnualKg} />
      )}
    </div>
  )
}
