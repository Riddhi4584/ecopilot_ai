import { createFileRoute } from '@tanstack/react-router'
import { motion } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Users, TreePine, Droplets, Wind } from 'lucide-react'
import { fadeInUp, staggerContainer } from '#/lib/design-tokens'

export const Route = createFileRoute('/_authenticated/community')({
  component: CommunityPage,
  head: () => ({ meta: [{ title: 'Community – EcoPilot AI' }] }),
})

// Mock aggregated community data (no personal data shared)
const COMMUNITY_STATS = {
  totalUsers: 2847,
  totalCO2Saved: 1243500, // kg
  averageScore: 58.4,
  topCategory: 'Transport',
}

const MONTHLY_SAVINGS = [
  { month: 'Jan', saved: 82400 },
  { month: 'Feb', saved: 94200 },
  { month: 'Mar', saved: 101000 },
  { month: 'Apr', saved: 115600 },
  { month: 'May', saved: 128900 },
  { month: 'Jun', saved: 143200 },
]

const TOP_ACTIONS = [
  { action: 'Switched to metro/public transit', users: 1243, co2Saved: 89000 },
  { action: 'Reduced meat consumption', users: 982, co2Saved: 67400 },
  { action: 'Installed rooftop solar', users: 541, co2Saved: 156000 },
  { action: 'Started composting', users: 876, co2Saved: 23400 },
  { action: 'Bought second-hand clothing', users: 1102, co2Saved: 31200 },
]

function CommunityPage() {
  return (
    <div className="p-6 max-w-5xl mx-auto">
      <motion.div variants={fadeInUp} initial="hidden" animate="visible" className="mb-6">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--leaf)] to-[var(--forest)] flex items-center justify-center shadow-md">
            <Users className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-serif text-3xl text-[var(--forest)]">Community Impact</h1>
            <p className="text-sm text-[var(--ink-subtle)]">Aggregated impact of EcoPilot users — no personal data shared</p>
          </div>
        </div>
      </motion.div>

      {/* Top stats */}
      <motion.div
        variants={staggerContainer(0.08)}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6"
      >
        {[
          { label: 'Active Users', value: COMMUNITY_STATS.totalUsers.toLocaleString('en-IN'), icon: '👥', desc: 'tracking their footprint' },
          { label: 'CO₂ Saved', value: `${(COMMUNITY_STATS.totalCO2Saved / 1000).toFixed(0)}t`, icon: '🌿', desc: 'collectively this year' },
          { label: 'Average Score', value: COMMUNITY_STATS.averageScore.toFixed(1), icon: '⭐', desc: 'community sustainability score' },
          { label: 'Top Action', value: COMMUNITY_STATS.topCategory, icon: '🏆', desc: 'most impact category' },
        ].map(({ label, value, icon, desc }) => (
          <motion.div key={label} variants={fadeInUp} className="kpi-card p-4 text-center">
            <div className="text-2xl mb-1" aria-hidden="true">{icon}</div>
            <p className="text-[10px] font-bold text-[var(--ink-subtle)] uppercase tracking-wide mb-1">{label}</p>
            <p className="text-xl font-bold text-[var(--ink)]">{value}</p>
            <p className="text-xs text-[var(--ink-subtle)]">{desc}</p>
          </motion.div>
        ))}
      </motion.div>

      {/* Community CO₂ savings trend */}
      <motion.div variants={fadeInUp} initial="hidden" animate="visible" className="glass-card p-6 mb-6">
        <h2 className="font-bold text-sm text-[var(--ink)] mb-1">Community CO₂ Savings Trend</h2>
        <p className="text-xs text-[var(--ink-subtle)] mb-4">Total kg CO₂ saved per month by all users</p>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={MONTHLY_SAVINGS}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(30,111,74,0.08)" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} unit=" kg" />
              <Tooltip contentStyle={{ borderRadius: '0.75rem', fontSize: 12 }} formatter={(v: number) => [`${v.toLocaleString()} kg CO₂`, 'Community Savings']} />
              <Bar dataKey="saved" fill="#1E6F4A" radius={[6, 6, 0, 0]} maxBarSize={40} name="CO₂ Saved" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* Top actions */}
      <motion.div variants={fadeInUp} initial="hidden" animate="visible" className="glass-card p-6 mb-6">
        <h2 className="font-bold text-sm text-[var(--ink)] mb-4">Top Community Actions</h2>
        <div className="space-y-3">
          {TOP_ACTIONS.map((item, i) => (
            <div key={item.action} className="flex items-center gap-3 p-3 rounded-xl bg-[var(--surface)] border border-[var(--glass-border)]">
              <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[var(--leaf)] to-[var(--forest)] flex items-center justify-center text-xs font-bold text-white flex-shrink-0">{i + 1}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[var(--ink)] truncate">{item.action}</p>
                <p className="text-xs text-[var(--ink-subtle)]">{item.users.toLocaleString('en-IN')} users · ↓ {(item.co2Saved / 1000).toFixed(1)}t CO₂ total</p>
              </div>
              <div className="text-xs font-bold text-[var(--leaf)]">↓ {(item.co2Saved / 1000).toFixed(1)}t</div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Impact equivalences */}
      <motion.div variants={fadeInUp} initial="hidden" animate="visible" className="glass-card p-6">
        <h2 className="font-bold text-sm text-[var(--ink)] mb-4">Our Collective Impact in Context</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { icon: TreePine, label: 'Trees Equivalent', value: `${(COMMUNITY_STATS.totalCO2Saved / 21).toFixed(0)}`, sub: 'trees growing for 1 year absorb ~21 kg CO₂' },
            { icon: Droplets, label: 'Fuel Saved', value: `${(COMMUNITY_STATS.totalCO2Saved / 2.31).toFixed(0)} L`, sub: 'litres of petrol not burned (2.31 kg CO₂/L)' },
            { icon: Wind, label: 'Clean Air Days', value: `${(COMMUNITY_STATS.totalCO2Saved / 5.5).toFixed(0)}`, sub: 'days of average Indian\'s air quality impact neutralised' },
          ].map(({ icon: Icon, label, value, sub }) => (
            <div key={label} className="bg-gradient-to-br from-[var(--mint-soft)] to-[var(--surface)] rounded-2xl p-4 border border-[var(--glass-border)] text-center">
              <Icon className="w-8 h-8 text-[var(--leaf)] mx-auto mb-2" aria-hidden="true" />
              <p className="text-[10px] font-bold text-[var(--ink-subtle)] uppercase tracking-wider mb-1">{label}</p>
              <p className="text-2xl font-bold text-[var(--leaf)] mb-1">{value}</p>
              <p className="text-xs text-[var(--ink-subtle)] leading-relaxed">{sub}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}
