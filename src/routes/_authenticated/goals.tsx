import React from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { motion } from 'framer-motion'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Target, CheckCircle2, Clock, AlertTriangle, Trash2, TrendingDown } from 'lucide-react'
import { supabase } from '#/lib/supabase'
import { calculateGoalIntelligence } from '#/lib/carbon/goals'
import { EmptyState, SkeletonCard } from '#/components/shared/StateComponents'
import { ExplainPanel } from '#/components/shared/ExplainPanel'
import { fadeInUp, staggerContainer } from '#/lib/design-tokens'

export const Route = createFileRoute('/_authenticated/goals')({
  component: GoalsPage,
  head: () => ({ meta: [{ title: 'Goals – EcoPilot AI' }] }),
})

const STATUS_ICON = {
  completed: { icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-50 border-green-200' },
  active:    { icon: Clock,         color: 'text-blue-600',  bg: 'bg-blue-50  border-blue-200'  },
  overdue:   { icon: AlertTriangle, color: 'text-red-600',   bg: 'bg-red-50   border-red-200'   },
  paused:    { icon: Clock,         color: 'text-gray-500',  bg: 'bg-gray-50  border-gray-200'  },
}

function GoalsPage() {
  const queryClient = useQueryClient()
  const [showAdd, setShowAdd] = React.useState(false)
  const [newGoal, setNewGoal] = React.useState({ title: '', targetAnnualKg: 1000, deadlineDays: 180 })

  const { data: goals, isLoading } = useQuery({
    queryKey: ['goals'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return []
      const { data } = await supabase.from('goals').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
      return data ?? []
    },
  })

  const { data: latestRecord } = useQuery({
    queryKey: ['latestRecord'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return null
      const { data } = await supabase.from('carbon_records').select('*').eq('user_id', user.id)
        .order('period_start', { ascending: false }).limit(1).single()
      return data
    },
  })

  const addMutation = useMutation({
    mutationFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')
      const deadline = new Date()
      deadline.setDate(deadline.getDate() + newGoal.deadlineDays)
      const { error } = await supabase.from('goals').insert({
        user_id: user.id,
        title: newGoal.title || 'Reduce my carbon footprint',
        target_value: newGoal.targetAnnualKg,
        baseline_value: latestRecord ? latestRecord.total_kg * 12 : 1800,
        current_value: latestRecord ? latestRecord.total_kg * 12 : 1800,
        deadline: deadline.toISOString().split('T')[0],
        status: 'active',
      })
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] })
      setShowAdd(false)
    },
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await supabase.from('goals').delete().eq('id', id)
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['goals'] }),
  })

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <motion.div variants={fadeInUp} initial="hidden" animate="visible" className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-3xl text-[var(--forest)] mb-1">Goals</h1>
          <p className="text-sm text-[var(--ink-subtle)]">Set and track your carbon reduction targets</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowAdd(s => !s)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[var(--leaf)] to-[var(--forest)] text-white font-semibold text-sm shadow-md"
          aria-expanded={showAdd}
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Add Goal
        </motion.button>
      </motion.div>

      {/* Add goal form */}
      {showAdd && (
        <motion.div
          initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
          className="glass-card p-6 mb-6"
        >
          <h2 className="font-bold text-base text-[var(--ink)] mb-4">New Carbon Reduction Goal</h2>
          <div className="space-y-4">
            <div>
              <label htmlFor="goal-title" className="block text-sm font-semibold text-[var(--ink)] mb-1.5">Goal Title</label>
              <input
                id="goal-title"
                type="text"
                value={newGoal.title}
                onChange={e => setNewGoal(g => ({ ...g, title: e.target.value }))}
                placeholder="e.g., Reduce transport emissions by 30%"
                className="w-full py-2.5 px-3 text-sm rounded-xl border border-[var(--glass-border)] bg-[var(--surface)] focus:outline-none focus:ring-2 focus:ring-[var(--leaf)]"
              />
            </div>
            <div>
              <div className="flex justify-between mb-1.5">
                <label htmlFor="target-kg" className="text-sm font-semibold text-[var(--ink)]">Target Annual Footprint</label>
                <span className="text-sm font-bold text-[var(--leaf)]">{newGoal.targetAnnualKg} kg CO₂/yr</span>
              </div>
              <input
                id="target-kg" type="range" min={200} max={3000} step={50}
                value={newGoal.targetAnnualKg}
                onChange={e => setNewGoal(g => ({ ...g, targetAnnualKg: parseInt(e.target.value) }))}
                className="w-full h-2 rounded-full accent-[var(--leaf)] cursor-pointer"
                aria-label={`Target: ${newGoal.targetAnnualKg} kg CO₂/year`}
              />
              <p className="text-xs text-[var(--ink-subtle)] mt-1">Paris 1.5°C target = 1,000 kg/yr · Eco-conscious = 800 kg/yr</p>
            </div>
            <div>
              <div className="flex justify-between mb-1.5">
                <label htmlFor="deadline-days" className="text-sm font-semibold text-[var(--ink)]">Deadline</label>
                <span className="text-sm font-bold text-[var(--leaf)]">{newGoal.deadlineDays} days</span>
              </div>
              <input
                id="deadline-days" type="range" min={30} max={730} step={30}
                value={newGoal.deadlineDays}
                onChange={e => setNewGoal(g => ({ ...g, deadlineDays: parseInt(e.target.value) }))}
                className="w-full h-2 rounded-full accent-[var(--leaf)] cursor-pointer"
                aria-label={`Deadline in ${newGoal.deadlineDays} days`}
              />
            </div>
          </div>
          <div className="flex gap-3 mt-5">
            <button onClick={() => setShowAdd(false)} className="px-4 py-2.5 rounded-xl border border-[var(--glass-border)] text-sm font-semibold text-[var(--ink)] hover:bg-[var(--accent)] transition-colors">
              Cancel
            </button>
            <button
              onClick={() => addMutation.mutate()}
              disabled={addMutation.isPending}
              className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[var(--leaf)] to-[var(--forest)] text-white font-bold text-sm shadow-md disabled:opacity-60"
            >
              {addMutation.isPending ? 'Saving…' : 'Create Goal'}
            </button>
          </div>
        </motion.div>
      )}

      {/* Goals list */}
      {isLoading && <div className="space-y-4">{[...Array(2)].map((_, i) => <SkeletonCard key={i} lines={4} />)}</div>}

      {!isLoading && (goals?.length ?? 0) === 0 && (
        <EmptyState
          title="No goals yet"
          description="Set a carbon reduction target to track your progress toward a sustainable lifestyle."
          icon={<Target className="w-8 h-8 text-[var(--leaf)]" />}
        />
      )}

      <motion.div variants={staggerContainer(0.07)} initial="hidden" animate="visible" className="space-y-4">
        {goals?.map((goal: any) => {
          const intelligence = calculateGoalIntelligence({
            title: goal.title,
            currentAnnualKg: goal.current_value,
            targetAnnualKg: goal.target_value,
            baselineAnnualKg: goal.baseline_value,
            createdAt: new Date(goal.created_at),
            deadline: new Date(goal.deadline),
          })

          const statusConfig = STATUS_ICON[intelligence.status as keyof typeof STATUS_ICON] ?? STATUS_ICON.active
          const StatusIcon = statusConfig.icon

          return (
            <motion.article key={goal.id} variants={fadeInUp} className="glass-card p-5">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-xl border ${statusConfig.bg}`}>
                    <StatusIcon className={`w-5 h-5 ${statusConfig.color}`} aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-[var(--ink)]">{goal.title}</h3>
                    <p className="text-xs text-[var(--ink-subtle)]">
                      Target: {(goal.target_value ?? 0).toLocaleString()} kg CO₂/yr · Deadline: {new Date(goal.deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => deleteMutation.mutate(goal.id)}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                  aria-label={`Delete goal: ${goal.title}`}
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {/* Progress bar */}
              <div className="mb-3">
                <div className="flex justify-between text-xs text-[var(--ink-subtle)] mb-1.5">
                  <span>Progress</span>
                  <span className="font-bold text-[var(--leaf)]">{intelligence.progressPercent.toFixed(0)}%</span>
                </div>
                <div className="h-2.5 rounded-full bg-[var(--mint-light)] overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, intelligence.progressPercent)}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                    className="h-full rounded-full bg-gradient-to-r from-[var(--leaf)] to-[var(--forest)]"
                    role="progressbar"
                    aria-valuenow={intelligence.progressPercent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${intelligence.progressPercent.toFixed(0)}% progress`}
                  />
                </div>
              </div>

              {/* Intelligence stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
                <Stat label="Days Left" value={intelligence.daysRemaining === 0 ? 'Overdue' : `${intelligence.daysRemaining}d`} />
                <Stat label="Weekly Need" value={`↓ ${intelligence.weeklyReductionNeededKg.toFixed(1)} kg`} />
                <Stat label="Achievement Prob." value={`${intelligence.achievementProbability}%`} />
                <Stat label="Status" value={intelligence.status.charAt(0).toUpperCase() + intelligence.status.slice(1)} />
              </div>

              <ExplainPanel explanation={intelligence.explanation} />
            </motion.article>
          )
        })}
      </motion.div>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-[var(--surface)] rounded-lg p-2.5 border border-[var(--glass-border)]">
      <p className="text-[10px] font-bold text-[var(--ink-subtle)] uppercase tracking-wide mb-0.5">{label}</p>
      <p className="text-sm font-bold text-[var(--ink)]">{value}</p>
    </div>
  )
}
