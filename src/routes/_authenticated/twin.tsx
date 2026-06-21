import React from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { motion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts'
import { supabase } from '#/lib/supabase'
import { calculateTotal } from '#/lib/carbon/total'
import { ExplainPanel } from '#/components/shared/ExplainPanel'
import { EmptyState } from '#/components/shared/StateComponents'
import { fadeInUp } from '#/lib/design-tokens'
import { Link } from '@tanstack/react-router'
import { ArrowRight, GitBranch } from 'lucide-react'

export const Route = createFileRoute('/_authenticated/twin')({
  component: TwinPage,
  head: () => ({ meta: [{ title: 'Carbon Twin – EcoPilot AI' }] }),
})

function TwinPage() {
  const [improvementRate, setImprovementRate] = React.useState(5)

  const { data, isLoading } = useQuery({
    queryKey: ['twin'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return null
      const { data: input } = await supabase.from('lifestyle_inputs').select('*').eq('user_id', user.id)
        .order('created_at', { ascending: false }).limit(1).single()
      return input
    },
  })

  const breakdown = React.useMemo(() => {
    if (!data) return null
    return calculateTotal({
      transport: data.transport as any,
      electricity: data.electricity as any,
      food: data.food as any,
      shopping: data.shopping as any,
      waste: data.waste as any,
    })
  }, [data])

  const projections = React.useMemo(() => {
    if (!breakdown) return []
    const baseAnnual = breakdown.totalAnnualKg
    const years = [0, 1, 2, 3, 5, 7, 10]
    return years.map(yr => ({
      year: yr === 0 ? 'Now' : `Y+${yr}`,
      'With Improvement': parseFloat((baseAnnual * Math.pow(1 - improvementRate / 100, yr)).toFixed(0)),
      'Business As Usual': parseFloat((baseAnnual * Math.pow(1.02, yr)).toFixed(0)),
      'Paris 1.5°C Target': 1000,
      'Eco-Conscious': 800,
    }))
  }, [breakdown, improvementRate])

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <motion.div variants={fadeInUp} initial="hidden" animate="visible" className="mb-6">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500 to-rose-700 flex items-center justify-center shadow-md">
            <GitBranch className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-serif text-3xl text-[var(--forest)]">Carbon Twin</h1>
            <p className="text-sm text-[var(--ink-subtle)]">Your digital twin: 1, 3, 5, and 10-year forecast</p>
          </div>
        </div>
      </motion.div>

      {!isLoading && !data && (
        <EmptyState
          title="No data for Carbon Twin"
          description="Complete the onboarding questionnaire to activate your Carbon Twin forecast."
          action={
            <Link to="/onboarding" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[var(--leaf)] to-[var(--forest)] text-white font-semibold text-sm shadow-md">
              Start Onboarding <ArrowRight className="w-4 h-4" />
            </Link>
          }
        />
      )}

      {breakdown && (
        <>
          {/* Improvement rate slider */}
          <motion.div variants={fadeInUp} initial="hidden" animate="visible" className="glass-card p-6 mb-6">
            <div className="flex justify-between items-center mb-3">
              <label htmlFor="improvement-rate" className="font-bold text-sm text-[var(--ink)]">
                Annual Improvement Rate
              </label>
              <span className="font-bold text-[var(--leaf)] text-lg">{improvementRate}%/year</span>
            </div>
            <input
              id="improvement-rate"
              type="range" min={0} max={20} step={1}
              value={improvementRate}
              onChange={e => setImprovementRate(parseInt(e.target.value))}
              className="w-full h-2 rounded-full accent-[var(--leaf)] cursor-pointer mb-2"
              aria-label={`Annual improvement rate: ${improvementRate}% per year`}
            />
            <p className="text-xs text-[var(--ink-subtle)]">
              At {improvementRate}%/year, your annual footprint drops from{' '}
              <strong>{breakdown.totalAnnualKg.toFixed(0)} kg</strong> today to{' '}
              <strong>{(breakdown.totalAnnualKg * Math.pow(1 - improvementRate / 100, 10)).toFixed(0)} kg</strong> in 10 years.
            </p>
          </motion.div>

          {/* Forecast chart */}
          <motion.div variants={fadeInUp} initial="hidden" animate="visible" className="glass-card p-6 mb-6">
            <h2 className="font-bold text-sm text-[var(--ink)] mb-1">10-Year Emissions Forecast</h2>
            <p className="text-xs text-[var(--ink-subtle)] mb-4">Comparison: your improvement path vs business-as-usual vs climate targets</p>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={projections}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(30,111,74,0.08)" />
                  <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} unit=" kg" />
                  <Tooltip contentStyle={{ borderRadius: '0.75rem', fontSize: 12 }} formatter={(v: number) => [`${v.toLocaleString()} kg CO₂/yr`, '']} />
                  <Legend />
                  <Line type="monotone" dataKey="With Improvement" stroke="#1E6F4A" strokeWidth={3} dot={{ fill: '#1E6F4A', r: 5 }} />
                  <Line type="monotone" dataKey="Business As Usual" stroke="#EF4444" strokeWidth={2} strokeDasharray="6 3" dot={{ fill: '#EF4444', r: 3 }} />
                  <Line type="monotone" dataKey="Paris 1.5°C Target" stroke="#8B5CF6" strokeWidth={1.5} strokeDasharray="3 3" dot={false} />
                  <Line type="monotone" dataKey="Eco-Conscious" stroke="#22C55E" strokeWidth={1.5} strokeDasharray="3 3" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <ExplainPanel
              explanation={{
                formula: `Projection(y) = current × (1 − ${improvementRate}%)^y`,
                factor: `${improvementRate}% annual reduction rate applied for up to 10 years`,
                factorSource: 'IEA World Energy Outlook 2023; IPCC AR6 mitigation pathways',
                category: 'Carbon Twin Projection',
                whyItMatters: 'Seeing the compounding effect of consistent improvement over 10 years makes long-term sustainability tangible.',
              }}
              className="mt-4"
            />
          </motion.div>

          {/* Milestone cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[1, 3, 5, 10].map(yr => {
              const projected = breakdown.totalAnnualKg * Math.pow(1 - improvementRate / 100, yr)
              const saved = (breakdown.totalAnnualKg - projected) * yr
              return (
                <motion.div
                  key={yr}
                  variants={fadeInUp}
                  initial="hidden"
                  animate="visible"
                  className="kpi-card p-4 text-center"
                  role="group"
                  aria-label={`Year +${yr} projection`}
                >
                  <p className="text-xs font-bold text-[var(--ink-subtle)] uppercase tracking-wide mb-2">Year +{yr}</p>
                  <p className="text-xl font-bold text-[var(--leaf)] mb-1">{(projected / 1000).toFixed(2)}t</p>
                  <p className="text-xs text-[var(--ink-subtle)]">CO₂/year</p>
                  <div className="mt-2 text-xs text-green-600 font-semibold">
                    ↓ {saved.toFixed(0)} kg saved total
                  </div>
                </motion.div>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
