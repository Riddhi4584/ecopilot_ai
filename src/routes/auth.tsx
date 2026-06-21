import React from 'react'
import { createFileRoute, redirect, useNavigate } from '@tanstack/react-router'
import { motion, AnimatePresence } from 'framer-motion'
import { z } from 'zod'
import { Leaf, Mail, Lock, User, Eye, EyeOff, ArrowRight, Chrome } from 'lucide-react'
import { supabase } from '#/lib/supabase'
import { fadeInUp, staggerContainer } from '#/lib/design-tokens'

export const Route = createFileRoute('/auth')({
  validateSearch: z.object({ redirect: z.string().optional() }),
  beforeLoad: async () => {
    const { data: { session } } = await supabase.auth.getSession()
    if (session) throw redirect({ to: '/dashboard' })
  },
  component: AuthPage,
  head: () => ({
    meta: [{ title: 'Sign In – EcoPilot AI' }],
  }),
})

type Tab = 'login' | 'signup' | 'forgot'

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

const signupSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

const forgotSchema = z.object({
  email: z.string().email('Please enter a valid email'),
})

function AuthPage() {
  const [tab, setTab] = React.useState<Tab>('login')
  const [showPass, setShowPass] = React.useState(false)
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [success, setSuccess] = React.useState<string | null>(null)
  const navigate = useNavigate()

  const [form, setForm] = React.useState({ name: '', email: '', password: '' })
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({})

  const updateField = (k: string, v: string) => {
    setForm(f => ({ ...f, [k]: v }))
    setFieldErrors(e => ({ ...e, [k]: '' }))
    setError(null)
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    const parsed = loginSchema.safeParse(form)
    if (!parsed.success) {
      const errs: Record<string, string> = {}
      parsed.error.errors.forEach(err => { errs[err.path[0] as string] = err.message })
      setFieldErrors(errs)
      return
    }
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({ email: form.email, password: form.password })
    setLoading(false)
    if (error) { setError(error.message); return }
    navigate({ to: '/dashboard' })
  }

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    const parsed = signupSchema.safeParse(form)
    if (!parsed.success) {
      const errs: Record<string, string> = {}
      parsed.error.errors.forEach(err => { errs[err.path[0] as string] = err.message })
      setFieldErrors(errs)
      return
    }
    setLoading(true)
    const { error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: { data: { full_name: form.name } },
    })
    setLoading(false)
    if (error) { setError(error.message); return }
    setSuccess('Check your email to confirm your account, then sign in.')
    setTab('login')
  }

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault()
    const parsed = forgotSchema.safeParse({ email: form.email })
    if (!parsed.success) { setFieldErrors({ email: parsed.error.errors[0].message }); return }
    setLoading(true)
    const { error } = await supabase.auth.resetPasswordForEmail(form.email, {
      redirectTo: `${window.location.origin}/reset-password`,
    })
    setLoading(false)
    if (error) { setError(error.message); return }
    setSuccess('Password reset link sent! Check your inbox.')
  }

  const handleGoogleSignIn = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/dashboard` },
    })
  }

  const handleDemoSignIn = async () => {
    setLoading(true)
    localStorage.setItem('ecopilot_demo_mode', 'true')
    const { error } = await supabase.auth.signInWithPassword({
      email: 'demo-user@ecopilot.ai',
      password: 'demopassword'
    })
    setLoading(false)
    if (error) { setError(error.message); return }
    navigate({ to: '/dashboard' })
  }

  return (
    <div className="min-h-screen flex hero-gradient">
      {/* Left panel: branding */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 p-12 bg-gradient-to-br from-[var(--forest)] to-[var(--forest-deep)] relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-[var(--mint)] blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full bg-[var(--leaf)] blur-2xl" />
        </div>
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-10 h-10 rounded-xl bg-[var(--mint)] flex items-center justify-center">
              <Leaf className="w-5 h-5 text-[var(--forest)]" />
            </div>
            <span className="font-serif text-2xl text-white">EcoPilot AI</span>
          </div>
          <h1 className="font-serif text-4xl text-white leading-tight mb-6">
            Intelligence for a<br />
            <span className="text-[var(--mint)]">sustainable future</span>
          </h1>
          <p className="text-[rgba(167,228,181,0.7)] text-lg leading-relaxed max-w-md">
            Track your carbon footprint, get AI-powered insights, and take meaningful action toward sustainability.
          </p>
        </div>

        <div className="relative z-10 grid grid-cols-2 gap-4">
          {[
            { value: '10+', label: 'Analytics Charts' },
            { value: 'AI', label: 'Gemini Powered' },
            { value: '5', label: 'Emission Categories' },
            { value: '100%', label: 'Transparent Calc' },
          ].map(({ value, label }) => (
            <div key={label} className="glass-card p-4" style={{ background: 'rgba(167,228,181,0.08)', borderColor: 'rgba(167,228,181,0.15)' }}>
              <p className="text-2xl font-bold text-white mb-1">{value}</p>
              <p className="text-xs text-[rgba(167,228,181,0.6)]">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel: auth form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          {/* Logo for mobile */}
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 rounded-lg bg-[var(--leaf)] flex items-center justify-center">
              <Leaf className="w-4 h-4 text-white" />
            </div>
            <span className="font-serif text-xl text-[var(--forest)]">EcoPilot AI</span>
          </div>

          <div className="glass-card p-8">
            {/* Tab switcher */}
            <div className="flex rounded-xl bg-[var(--surface)] p-1 mb-6" role="tablist">
              {(['login', 'signup', 'forgot'] as Tab[]).map(t => (
                <button
                  key={t}
                  role="tab"
                  aria-selected={tab === t}
                  onClick={() => { setTab(t); setError(null); setSuccess(null) }}
                  className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all capitalize ${
                    tab === t
                      ? 'bg-[var(--leaf)] text-white shadow-sm'
                      : 'text-[var(--ink-subtle)] hover:text-[var(--ink)]'
                  }`}
                >
                  {t === 'forgot' ? 'Forgot' : t === 'login' ? 'Sign In' : 'Sign Up'}
                </button>
              ))}
            </div>

            {/* Success / Error messages */}
            <AnimatePresence mode="wait">
              {success && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="mb-4 p-3 rounded-xl bg-green-50 border border-green-200 text-green-700 text-sm"
                  role="alert"
                >
                  ✓ {success}
                </motion.div>
              )}
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm"
                  role="alert"
                >
                  ✕ {error}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Forms */}
            <AnimatePresence mode="wait">
              <motion.div
                key={tab}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.15 }}
              >
                {tab === 'login' && (
                  <form onSubmit={handleLogin} noValidate>
                    <div className="space-y-4">
                      <Field
                        id="login-email" label="Email" type="email" icon={<Mail className="w-4 h-4" />}
                        value={form.email} onChange={v => updateField('email', v)}
                        error={fieldErrors.email} placeholder="you@example.com"
                      />
                      <Field
                        id="login-password" label="Password"
                        type={showPass ? 'text' : 'password'} icon={<Lock className="w-4 h-4" />}
                        value={form.password} onChange={v => updateField('password', v)}
                        error={fieldErrors.password} placeholder="Your password"
                        suffix={
                          <button type="button" onClick={() => setShowPass(s => !s)} aria-label={showPass ? 'Hide password' : 'Show password'}>
                            {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        }
                      />
                    </div>
                    <SubmitButton loading={loading} label="Sign In" />
                    <GoogleButton onClick={handleGoogleSignIn} />
                    <DemoButton onClick={handleDemoSignIn} />
                  </form>
                )}

                {tab === 'signup' && (
                  <form onSubmit={handleSignup} noValidate>
                    <div className="space-y-4">
                      <Field
                        id="signup-name" label="Full Name" type="text" icon={<User className="w-4 h-4" />}
                        value={form.name} onChange={v => updateField('name', v)}
                        error={fieldErrors.name} placeholder="Priya Sharma"
                      />
                      <Field
                        id="signup-email" label="Email" type="email" icon={<Mail className="w-4 h-4" />}
                        value={form.email} onChange={v => updateField('email', v)}
                        error={fieldErrors.email} placeholder="you@example.com"
                      />
                      <Field
                        id="signup-password" label="Password"
                        type={showPass ? 'text' : 'password'} icon={<Lock className="w-4 h-4" />}
                        value={form.password} onChange={v => updateField('password', v)}
                        error={fieldErrors.password} placeholder="Min. 8 characters"
                        suffix={
                          <button type="button" onClick={() => setShowPass(s => !s)} aria-label={showPass ? 'Hide password' : 'Show password'}>
                            {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        }
                      />
                    </div>
                    <SubmitButton loading={loading} label="Create Account" />
                    <GoogleButton onClick={handleGoogleSignIn} />
                    <DemoButton onClick={handleDemoSignIn} />
                  </form>
                )}

                {tab === 'forgot' && (
                  <form onSubmit={handleForgot} noValidate>
                    <p className="text-sm text-[var(--ink-subtle)] mb-4 leading-relaxed">
                      Enter your email and we'll send a password reset link.
                    </p>
                    <Field
                      id="forgot-email" label="Email" type="email" icon={<Mail className="w-4 h-4" />}
                      value={form.email} onChange={v => updateField('email', v)}
                      error={fieldErrors.email} placeholder="you@example.com"
                    />
                    <SubmitButton loading={loading} label="Send Reset Link" />
                  </form>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <p className="text-center text-xs text-[var(--ink-subtle)] mt-6">
            By continuing, you agree to our{' '}
            <a href="#" className="text-[var(--leaf)] hover:underline">Terms</a> and{' '}
            <a href="#" className="text-[var(--leaf)] hover:underline">Privacy Policy</a>.
          </p>
        </motion.div>
      </div>
    </div>
  )
}

// ── Helper sub-components ──────────────────────────────────────────────

interface FieldProps {
  id: string
  label: string
  type: string
  icon: React.ReactNode
  value: string
  onChange: (v: string) => void
  error?: string
  placeholder?: string
  suffix?: React.ReactNode
}

function Field({ id, label, type, icon, value, onChange, error, placeholder, suffix }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-[var(--ink)] mb-1.5">{label}</label>
      <div className="relative">
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-subtle)]" aria-hidden="true">
          {icon}
        </div>
        <input
          id={id}
          type={type}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`w-full pl-10 ${suffix ? 'pr-10' : 'pr-4'} py-2.5 text-sm rounded-xl border transition-colors bg-[var(--surface)]
            ${error ? 'border-red-300 focus:ring-red-300' : 'border-[var(--glass-border)] focus:ring-[var(--leaf)]'}
            focus:outline-none focus:ring-2 focus:border-transparent placeholder:text-[var(--ink-subtle)]`}
        />
        {suffix && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--ink-subtle)]">
            {suffix}
          </div>
        )}
      </div>
      {error && (
        <p id={`${id}-error`} className="text-xs text-red-600 mt-1" role="alert">{error}</p>
      )}
    </div>
  )
}

function SubmitButton({ loading, label }: { loading: boolean; label: string }) {
  return (
    <motion.button
      type="submit"
      disabled={loading}
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
      className="w-full mt-5 py-3 rounded-xl bg-gradient-to-r from-[var(--leaf)] to-[var(--forest)] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-shadow disabled:opacity-60"
    >
      {loading ? (
        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
      ) : (
        <>
          {label}
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </>
      )}
    </motion.button>
  )
}

function GoogleButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full mt-3 py-3 rounded-xl border border-[var(--glass-border)] bg-[var(--surface)] text-[var(--ink)] font-semibold text-sm flex items-center justify-center gap-2 hover:bg-[var(--accent)] transition-colors"
    >
      <Chrome className="w-4 h-4" aria-hidden="true" />
      Continue with Google
    </button>
  )
}

function DemoButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full mt-3 py-3 rounded-xl border-2 border-dashed border-[var(--leaf)] bg-[var(--surface)] text-[var(--leaf)] font-bold text-sm flex items-center justify-center gap-2 hover:bg-[var(--accent)] transition-colors"
    >
      <Leaf className="w-4 h-4" aria-hidden="true" />
      Enter Demo Mode (Instant Access)
    </button>
  )
}
