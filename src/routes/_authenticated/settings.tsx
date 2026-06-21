import React from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { motion } from 'framer-motion'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Settings, User, Key, Bell, Palette, Shield } from 'lucide-react'
import { supabase } from '#/lib/supabase'
import { fadeInUp } from '#/lib/design-tokens'

export const Route = createFileRoute('/_authenticated/settings')({
  component: SettingsPage,
  head: () => ({ meta: [{ title: 'Settings – EcoPilot AI' }] }),
})

function SettingsPage() {
  const queryClient = useQueryClient()
  const { data: profile } = useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return null
      const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      return { ...data, email: user.email }
    },
  })

  const [displayName, setDisplayName] = React.useState('')
  React.useEffect(() => { if (profile?.display_name) setDisplayName(profile.display_name) }, [profile])

  const updateMutation = useMutation({
    mutationFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')
      await supabase.from('profiles').update({ display_name: displayName, updated_at: new Date().toISOString() }).eq('id', user.id)
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['profile'] }),
  })

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <motion.div variants={fadeInUp} initial="hidden" animate="visible" className="mb-6">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--ink-muted)] to-[var(--ink)] flex items-center justify-center shadow-md">
            <Settings className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-serif text-3xl text-[var(--forest)]">Settings</h1>
            <p className="text-sm text-[var(--ink-subtle)]">Manage your account and preferences</p>
          </div>
        </div>
      </motion.div>

      <div className="space-y-5">
        {/* Profile */}
        <motion.div variants={fadeInUp} initial="hidden" animate="visible" className="glass-card p-6">
          <div className="flex items-center gap-2 mb-4">
            <User className="w-4 h-4 text-[var(--leaf)]" />
            <h2 className="font-bold text-sm text-[var(--ink)]">Profile</h2>
          </div>
          <div className="space-y-4">
            <div>
              <label htmlFor="display-name" className="block text-sm font-semibold text-[var(--ink)] mb-1.5">Display Name</label>
              <input
                id="display-name"
                type="text"
                value={displayName}
                onChange={e => setDisplayName(e.target.value)}
                className="w-full py-2.5 px-3 text-sm rounded-xl border border-[var(--glass-border)] bg-[var(--surface)] focus:outline-none focus:ring-2 focus:ring-[var(--leaf)]"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[var(--ink)] mb-1.5">Email</label>
              <p className="text-sm text-[var(--ink-subtle)] py-2.5 px-3 rounded-xl bg-[var(--surface)] border border-[var(--glass-border)]">
                {profile?.email ?? '—'}
              </p>
            </div>
            <button
              onClick={() => updateMutation.mutate()}
              disabled={updateMutation.isPending}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[var(--leaf)] to-[var(--forest)] text-white font-semibold text-sm shadow-md disabled:opacity-60"
            >
              {updateMutation.isPending ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </motion.div>

        {/* Data & Privacy */}
        <motion.div variants={fadeInUp} initial="hidden" animate="visible" className="glass-card p-6">
          <div className="flex items-center gap-2 mb-4">
            <Shield className="w-4 h-4 text-[var(--leaf)]" />
            <h2 className="font-bold text-sm text-[var(--ink)]">Data & Privacy</h2>
          </div>
          <p className="text-sm text-[var(--ink-muted)] mb-4 leading-relaxed">
            Your data is stored securely in Supabase. Row Level Security ensures only you can access your records.
            We never share personal data — community stats use only aggregated, anonymised totals.
          </p>
          <div className="flex gap-3">
            <button
              onClick={async () => {
                const { data: { user } } = await supabase.auth.getUser()
                if (!user) return
                await Promise.all([
                  supabase.from('carbon_records').delete().eq('user_id', user.id),
                  supabase.from('lifestyle_inputs').delete().eq('user_id', user.id),
                  supabase.from('score_history').delete().eq('user_id', user.id),
                ])
                window.location.reload()
              }}
              className="px-4 py-2.5 rounded-xl border border-red-200 text-red-600 text-sm font-semibold hover:bg-red-50 transition-colors"
            >
              Clear All My Data
            </button>
          </div>
        </motion.div>

        {/* Account */}
        <motion.div variants={fadeInUp} initial="hidden" animate="visible" className="glass-card p-6">
          <div className="flex items-center gap-2 mb-4">
            <Key className="w-4 h-4 text-[var(--leaf)]" />
            <h2 className="font-bold text-sm text-[var(--ink)]">Account</h2>
          </div>
          <button
            onClick={async () => {
              await supabase.auth.signOut()
              window.location.href = '/'
            }}
            className="px-5 py-2.5 rounded-xl border border-[var(--glass-border)] text-sm font-semibold text-[var(--ink)] hover:bg-[var(--accent)] transition-colors"
          >
            Sign Out
          </button>
        </motion.div>
      </div>
    </div>
  )
}
