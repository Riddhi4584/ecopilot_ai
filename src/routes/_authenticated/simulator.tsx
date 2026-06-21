import React from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { motion } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import { supabase } from '#/lib/supabase'
import { useQuery } from '@tanstack/react-query'
import { calculateTotal } from '#/lib/carbon/total'
import { ExplainPanel } from '#/components/shared/ExplainPanel'
import { EmptyState } from '#/components/shared/StateComponents'
import { fadeInUp } from '#/lib/design-tokens'
import { Link } from '@tanstack/react-router'
import { ArrowRight, Sliders } from 'lucide-react'

export const Route = createFileRoute('/_authenticated/simulator')({
  component: SimulatorPage,
  head: () => ({ meta: [{ title: 'Future Simulator – EcoPilot AI' }] }),
})

function SimulatorPage() {
  const { data: inputData } = useQuery({
    queryKey: ['latestInput'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return null
      const { data } = await supabase.from('lifestyle_inputs').select('*').eq('user_id', user.id)
        .order('created_at', { ascending: false }).limit(1).single()
      return data
    },
  })

  const baseBreakdown = React.useMemo(() => {
    if (!inputData) return null
    return calculateTotal({
      transport: inputData.transport as any,
      electricity: inputData.electricity as any,
      food: inputData.food as any,
      shopping: inputData.shopping as any,
      waste: inputData.waste as any,
    })
  }, [inputData])

  const [modifiers, setModifiers] = React.useState({
    transportMultiplier: 1.0,
    electricityMultiplier: 1.0,
    foodMultiplier: 1.0,
    shoppingMultiplier: 1.0,
    wasteMultiplier: 1.0,
  })

  const simulatedBreakdown = React.useMemo(() => {
    if (!baseBreakdown) return null
    const tm = modifiers.transportMultiplier
    const em = modifiers.electricityMultiplier
    const fm = modifiers.foodMultiplier
    const sm = modifiers.shoppingMultiplier
    const wm = modifiers.wasteMultiplier

    const transport = baseBreakdown.transport.monthlyKg * tm
    const electricity = baseBreakdown.electricity.monthlyKg * em
    const food = baseBreakdown.food.monthlyKg * fm
    const shopping = baseBreakdown.shopping.monthlyKg * sm
    const waste = baseBreakdown.waste.monthlyKg * wm
    const total = transport + electricity + food + shopping + waste

    return {
      transport: parseFloat(transport.toFixed(1)),
      electricity: parseFloat(electricity.toFixed(1)),
      food: parseFloat(food.toFixed(1)),
      shopping: parseFloat(shopping.toFixed(1)),
      waste: parseFloat(waste.toFixed(1)),
      total: parseFloat(total.toFixed(1)),
    }
  }, [baseBreakdown, modifiers])

  const delta = simulatedBreakdown && baseBreakdown
    ? parseFloat((simulatedBreakdown.total - baseBreakdown.totalMonthlyKg).toFixed(1))
    : 0

  const SLIDERS = [
    { key: 'transportMultiplier', label: 'Transport', emoji: '🚗' },
    { key: 'electricityMultiplier', label: 'Electricity', emoji: '⚡' },
    { key: 'foodMultiplier', label: 'Food & Diet', emoji: '🍽️' },
    { key: 'shoppingMultiplier', label: 'Shopping', emoji: '🛍️' },
    { key: 'wasteMultiplier', label: 'Waste', emoji: '♻️' },
  ]

  const chartData = simulatedBreakdown && baseBreakdown ? [
    { name: 'Transport',    base: baseBreakdown.transport.monthlyKg,    sim: simulatedBreakdown.transport },
    { name: 'Electricity',  base: baseBreakdown.electricity.monthlyKg,  sim: simulatedBreakdown.electricity },
    { name: 'Food',         base: baseBreakdown.food.monthlyKg,         sim: simulatedBreakdown.food },
    { name: 'Shopping',     base: baseBreakdown.shopping.monthlyKg,     sim: simulatedBreakdown.shopping },
    { name: 'Waste',        base: baseBreakdown.waste.monthlyKg,        sim: simulatedBreakdown.waste },
  ] : []

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <motion.div variants={fadeInUp} initial="hidden" animate="visible" className="mb-6">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center shadow-md">
            <Sliders className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-serif text-3xl text-[var(--forest)]">Future Simulator</h1>
            <p className="text-sm text-[var(--ink-subtle)]">Adjust sliders to instantly see carbon impact — no API call needed</p>
          </div>
        </div>
      </motion.div>

      {!inputData && (
        <EmptyState
          title="No baseline data"
          description="Complete onboarding first to set your baseline emissions for simulation."
          action={
            <Link to="/onboarding" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[var(--leaf)] to-[var(--forest)] text-white font-semibold text-sm shadow-md">
              Start Onboarding <ArrowRight className="w-4 h-4" />
            </Link>
          }
        />
      )}

      {baseBreakdown && simulatedBreakdown && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Sliders panel */}
          <motion.div variants={fadeInUp} initial="hidden" animate="visible" className="glass-card p-6">
            <h2 className="font-bold text-sm text-[var(--ink)] mb-4">Lifestyle Modifiers</h2>
            <div className="space-y-5">
              {SLIDERS.map(({ key, label, emoji }) => {
                const val = modifiers[key as keyof typeof modifiers]
                const pct = Math.round((val - 1) * 100)
                return (
                  <div key={key}>
                    <div className="flex justify-between items-center mb-1.5">
                      <label htmlFor={`sim-${key}`} className="text-sm font-semibold text-[var(--ink)]">
                        {emoji} {label}
                      </label>
                      <span className={`text-xs font-bold ${pct < 0 ? 'text-green-600' : pct > 0 ? 'text-red-500' : 'text-[var(--ink-subtle)]'}`}>
                        {pct === 0 ? 'Unchanged' : `${pct > 0 ? '+' : ''}${pct}%`}
                      </span>
                    </div>
                    <input
                      id={`sim-${key}`}
                      type="range" min={0} max={3} step={0.05}
                      value={val}
                      onChange={e => setModifiers(m => ({ ...m, [key]: parseFloat(e.target.value) }))}
                      className="w-full h-2 rounded-full accent-[var(--leaf)] cursor-pointer"
                      aria-label={`${label} modifier: ${pct > 0 ? '+' : ''}${pct}%`}
                    />
                    <div className="flex justify-between text-[10px] text-[var(--ink-subtle)] mt-0.5">
                      <span>0× (zero)</span><span>1× (current)</span><span>3× (triple)</span>
                    </div>
                  </div>
                )
              })}
            </div>

            <button
              onClick={() => setModifiers({ transportMultiplier: 1, electricityMultiplier: 1, foodMultiplier: 1, shoppingMultiplier: 1, wasteMultiplier: 1 })}
              className="mt-5 text-xs text-[var(--ink-subtle)] hover:text-[var(--leaf)] underline transition-colors"
            >
              Reset to current baseline
            </button>
          </motion.div>

          {/* Results panel */}
          <motion.div variants={fadeInUp} initial="hidden" animate="visible" className="space-y-4">
            {/* Delta summary */}
            <div className={`glass-card p-5 border-2 ${delta < 0 ? 'border-green-300' : delta > 0 ? 'border-red-300' : 'border-[var(--glass-border)]'}`}>
              <p className="text-xs font-bold text-[var(--ink-subtle)] uppercase tracking-wide mb-2">Simulated Monthly Total</p>
              <p className="text-4xl font-bold text-[var(--ink)] mb-1">
                {simulatedBreakdown.total} <span className="text-base font-normal text-[var(--ink-subtle)]">kg CO₂</span>
              </p>
              <p className={`text-sm font-semibold ${delta < 0 ? 'text-green-600' : delta > 0 ? 'text-red-500' : 'text-[var(--ink-subtle)]'}`}>
                {delta === 0 ? 'No change' : `${delta > 0 ? '+' : ''}${delta} kg vs current (${(delta * 12).toFixed(0)} kg/year)`}
              </p>
            </div>

            {/* Comparison bar chart */}
            <div className="glass-card p-5">
              <p className="text-xs font-bold text-[var(--ink-subtle)] uppercase tracking-wide mb-3">Baseline vs Simulated (kg/month)</p>
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} barGap={4} barCategoryGap="30%">
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(30,111,74,0.08)" />
                    <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: '#6B7280' }} axisLine={false} tickLine={false} unit=" kg" />
                    <Tooltip contentStyle={{ borderRadius: '0.75rem', fontSize: 12 }} formatter={(v: number) => [`${v} kg/month`, '']} />
                    <Bar dataKey="base" fill="#A7E4B5" name="Current" radius={[4, 4, 0, 0]} maxBarSize={24} />
                    <Bar dataKey="sim" fill="#1E6F4A" name="Simulated" radius={[4, 4, 0, 0]} maxBarSize={24} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <ExplainPanel
              explanation={{
                formula: `Simulated = baseline × category_multiplier per category`,
                factor: 'User-controlled multipliers (0× to 3×) applied to each base category emission',
                factorSource: 'Based on lifestyle inputs + real-time recalculation with IPCC emission factors',
                category: 'Future Simulator',
                whyItMatters: 'Seeing the immediate impact of lifestyle changes removes ambiguity about what actually moves the needle on your carbon footprint.',
              }}
            />
          </motion.div>
        </div>
      )}
    </div>
  )
}
