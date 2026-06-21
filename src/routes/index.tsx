import { createFileRoute, Link } from '@tanstack/react-router'
import { motion, useScroll, useTransform } from 'framer-motion'
import { Leaf, BarChart3, Bot, Target, Sliders, GitBranch, Shield, ChevronDown, ArrowRight, Zap, Eye, TrendingDown, Users } from 'lucide-react'
import { staggerContainer, fadeInUp, scaleIn } from '#/lib/design-tokens'

export const Route = createFileRoute('/')({
  component: LandingPage,
  head: () => ({
    meta: [
      { title: 'EcoPilot AI – Sustainability Intelligence Platform' },
      { name: 'description', content: 'Track, understand, and reduce your carbon footprint with AI-powered insights, real-time analytics, benchmarking, and personalized coaching.' },
    ],
  }),
})

const FEATURES = [
  {
    icon: BarChart3,
    title: 'Advanced Analytics',
    desc: '10+ interactive BI-style charts: monthly trends, source breakdown, score history, carbon twin forecasts, and more.',
    color: 'from-[var(--leaf)] to-[var(--forest)]',
  },
  {
    icon: Bot,
    title: 'AI Sustainability Coach',
    desc: 'Gemini-powered analysis returns your top 5 actions with CO₂ saved, ₹ savings, difficulty, and a 7-day plan.',
    color: 'from-blue-500 to-blue-700',
  },
  {
    icon: Eye,
    title: 'Full Explainability',
    desc: 'Every carbon number shows its formula, emission factor, and scientific source. Zero black boxes.',
    color: 'from-amber-500 to-amber-700',
  },
  {
    icon: Target,
    title: 'Smart Goals',
    desc: 'AI-calculated progress %, days remaining, weekly reduction needed, and achievement probability.',
    color: 'from-emerald-500 to-emerald-700',
  },
  {
    icon: Sliders,
    title: 'Future Simulator',
    desc: 'Adjust lifestyle sliders and see real-time carbon impact recalculated instantly — no API call needed.',
    color: 'from-purple-500 to-purple-700',
  },
  {
    icon: GitBranch,
    title: 'Carbon Twin',
    desc: '1, 3, 5, and 10-year forecasts of your projected emissions, score, and cumulative savings.',
    color: 'from-rose-500 to-rose-700',
  },
]

const STATS = [
  { value: '5', label: 'Emission Categories', sub: 'Transport, Electricity, Food, Shopping, Waste' },
  { value: '10+', label: 'Analytics Charts', sub: 'BI-grade interactive visualisations' },
  { value: 'IPCC', label: 'Sourced Factors', sub: 'AR6, CEA, Poore & Nemecek, World Bank' },
  { value: '100%', label: 'Transparent', sub: 'Every formula shown, every source cited' },
]

const TESTIMONIALS = [
  {
    name: 'Ananya Krishnan',
    role: 'Climate Researcher, IISc',
    quote: 'Finally a tool that shows me exactly HOW each number is calculated. The explainability layer is something I\'ve never seen before.',
  },
  {
    name: 'Rohan Mehta',
    role: 'Sustainability Manager',
    quote: 'The AI Coach gave me a 7-day plan that was actually actionable. Cut my transport emissions by 30% in the first month.',
  },
  {
    name: 'Priya Nair',
    role: 'Urban Planner',
    quote: 'The Carbon Twin forecast convinced my team to switch to EVs. Seeing 10 years of projected savings made it real.',
  },
]

function LandingPage() {
  return (
    <div className="min-h-screen">
      {/* ── Navbar ── */}
      <nav
        className="sticky top-0 z-50 flex items-center justify-between px-8 py-4"
        style={{ background: 'var(--header-bg)', borderBottom: '1px solid var(--line)', backdropFilter: 'blur(10px)' }}
        role="navigation"
        aria-label="Main navigation"
      >
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[var(--leaf)] flex items-center justify-center">
            <Leaf className="w-4 h-4 text-white" />
          </div>
          <span className="font-serif text-xl text-[var(--forest)] font-semibold">EcoPilot AI</span>
        </div>
        <div className="hidden md:flex items-center gap-6">
          <a href="#features" className="nav-link text-sm">Features</a>
          <a href="#how-it-works" className="nav-link text-sm">How It Works</a>
          <a href="#community" className="nav-link text-sm">Community</a>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/auth" className="text-sm font-semibold text-[var(--leaf)] hover:text-[var(--forest)] transition-colors">
            Sign In
          </Link>
          <Link
            to="/auth"
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-[var(--leaf)] to-[var(--forest)] text-white text-sm font-semibold shadow-md hover:shadow-lg transition-shadow"
          >
            Get Started Free
          </Link>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="hero-gradient py-24 px-8 text-center relative overflow-hidden" aria-labelledby="hero-heading">
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-[var(--mint)] opacity-10 blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-64 h-64 rounded-full bg-[var(--leaf)] opacity-8 blur-2xl" />
        </div>

        <motion.div
          variants={staggerContainer(0.1, 0.2)}
          initial="hidden"
          animate="visible"
          className="max-w-4xl mx-auto relative z-10"
        >
          <motion.div variants={fadeInUp} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[var(--glass-border)] bg-[var(--surface)] text-xs font-semibold text-[var(--leaf)] mb-8 shadow-sm">
            <Zap className="w-3 h-3" aria-hidden="true" />
            Powered by Gemini AI · IPCC-sourced factors
          </motion.div>

          <motion.h1
            variants={fadeInUp}
            id="hero-heading"
            className="font-serif text-5xl md:text-7xl text-[var(--forest)] leading-tight mb-6"
          >
            Your personal
            <br />
            <span className="text-[var(--leaf)]">sustainability</span> AI
          </motion.h1>

          <motion.p variants={fadeInUp} className="text-xl text-[var(--ink-muted)] max-w-2xl mx-auto mb-10 leading-relaxed">
            Track your carbon footprint with scientific precision. Get AI coaching. Benchmark against averages.
            Understand every number. Take real action.
          </motion.p>

          <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/auth"
              className="px-8 py-4 rounded-2xl bg-gradient-to-r from-[var(--leaf)] to-[var(--forest)] text-white font-bold text-base shadow-xl hover:shadow-2xl transition-shadow flex items-center gap-2"
            >
              Start for Free
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </Link>
            <a
              href="#features"
              className="px-8 py-4 rounded-2xl border border-[var(--glass-border)] bg-[var(--surface)] text-[var(--leaf)] font-bold text-base flex items-center gap-2 hover:bg-[var(--accent)] transition-colors"
            >
              See Features
              <ChevronDown className="w-5 h-5" aria-hidden="true" />
            </a>
          </motion.div>
        </motion.div>
      </section>

      {/* ── Stats bar ── */}
      <section className="py-12 px-8 border-y border-[var(--line)] bg-[var(--surface)]" aria-label="Platform statistics">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          {STATS.map(({ value, label, sub }) => (
            <motion.div
              key={label}
              variants={scaleIn}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="text-center"
            >
              <p className="font-serif text-4xl font-bold text-[var(--leaf)] mb-1">{value}</p>
              <p className="font-semibold text-sm text-[var(--ink)] mb-0.5">{label}</p>
              <p className="text-xs text-[var(--ink-subtle)]">{sub}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" className="py-20 px-8" aria-labelledby="features-heading">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <h2 id="features-heading" className="font-serif text-4xl text-[var(--forest)] mb-4">
              Everything you need to go green
            </h2>
            <p className="text-[var(--ink-muted)] max-w-2xl mx-auto text-lg">
              From raw data to AI recommendations, EcoPilot covers the full sustainability journey.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map(({ icon: Icon, title, desc, color }, i) => (
              <motion.div
                key={title}
                variants={fadeInUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                transition={{ delay: i * 0.07 }}
                className="glass-card p-6"
              >
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center mb-4 shadow-md`} aria-hidden="true">
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-bold text-[var(--ink)] text-base mb-2">{title}</h3>
                <p className="text-sm text-[var(--ink-muted)] leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section id="how-it-works" className="py-20 px-8 bg-gradient-to-br from-[var(--forest)] to-[var(--forest-deep)] relative overflow-hidden" aria-labelledby="hiw-heading">
        <div className="absolute inset-0 opacity-5 pointer-events-none" aria-hidden="true">
          <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-[var(--mint)] blur-3xl" />
        </div>
        <div className="max-w-5xl mx-auto relative z-10">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-14">
            <h2 id="hiw-heading" className="font-serif text-4xl text-white mb-4">How it works</h2>
            <p className="text-[rgba(167,228,181,0.7)] text-lg">Three steps from zero to sustainability intelligence</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Answer 5 questions', desc: 'Tell us about your transport, electricity, food, shopping, and waste habits. Takes 2 minutes.' },
              { step: '02', title: 'Get your footprint', desc: 'See your carbon breakdown with full scientific transparency — every formula, every source cited.' },
              { step: '03', title: 'Act with AI guidance', desc: 'Your AI coach creates a personalized weekly plan. Track progress, hit goals, see your impact grow.' },
            ].map(({ step, title, desc }) => (
              <motion.div
                key={step}
                variants={fadeInUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                className="text-center"
              >
                <div className="w-16 h-16 rounded-2xl bg-[rgba(167,228,181,0.15)] border border-[rgba(167,228,181,0.2)] flex items-center justify-center mx-auto mb-4">
                  <span className="font-serif text-2xl font-bold text-[var(--mint)]">{step}</span>
                </div>
                <h3 className="font-bold text-white text-lg mb-2">{title}</h3>
                <p className="text-[rgba(167,228,181,0.6)] text-sm leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section className="py-20 px-8" aria-labelledby="testimonials-heading">
        <div className="max-w-5xl mx-auto">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-14">
            <h2 id="testimonials-heading" className="font-serif text-4xl text-[var(--forest)] mb-4">What users say</h2>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map(({ name, role, quote }) => (
              <motion.blockquote
                key={name}
                variants={scaleIn}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                className="glass-card p-6"
              >
                <p className="text-sm text-[var(--ink-muted)] italic leading-relaxed mb-4">"{quote}"</p>
                <footer>
                  <p className="font-semibold text-[var(--ink)] text-sm">{name}</p>
                  <p className="text-xs text-[var(--ink-subtle)]">{role}</p>
                </footer>
              </motion.blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-20 px-8 hero-gradient text-center" aria-labelledby="cta-heading">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-2xl mx-auto"
        >
          <h2 id="cta-heading" className="font-serif text-4xl text-[var(--forest)] mb-4">
            Start your sustainability journey today
          </h2>
          <p className="text-[var(--ink-muted)] mb-8">Free forever. No credit card required. Full AI coach access.</p>
          <Link
            to="/auth"
            className="inline-flex items-center gap-2 px-10 py-4 rounded-2xl bg-gradient-to-r from-[var(--leaf)] to-[var(--forest)] text-white font-bold text-base shadow-xl hover:shadow-2xl transition-shadow"
          >
            Create Free Account
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </Link>
        </motion.div>
      </section>

      {/* ── Footer ── */}
      <footer className="py-10 px-8 border-t border-[var(--line)] bg-[var(--surface)]" role="contentinfo">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Leaf className="w-5 h-5 text-[var(--leaf)]" aria-hidden="true" />
            <span className="font-serif font-semibold text-[var(--forest)]">EcoPilot AI</span>
          </div>
          <p className="text-xs text-[var(--ink-subtle)]">
            Carbon factors sourced from IPCC AR6, CEA India, World Bank, Poore & Nemecek (2018)
          </p>
          <p className="text-xs text-[var(--ink-subtle)]">© 2026 EcoPilot AI. Open for a sustainable future.</p>
        </div>
      </footer>
    </div>
  )
}
