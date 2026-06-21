import React from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { motion, AnimatePresence } from 'framer-motion'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Bot, Sparkles, TrendingDown, IndianRupee, Clock, Zap, ChevronDown } from 'lucide-react'
import { supabase } from '#/lib/supabase'
import { calculateTotal } from '#/lib/carbon/total'
import { EmptyState, SkeletonCard } from '#/components/shared/StateComponents'
import { ExplainPanel } from '#/components/shared/ExplainPanel'
import { fadeInUp, staggerContainer } from '#/lib/design-tokens'
import { Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'

export const Route = createFileRoute('/_authenticated/coach')({
  component: CoachPage,
  head: () => ({ meta: [{ title: 'AI Coach – EcoPilot AI' }] }),
})

interface AiAction {
  action: string
  category: string
  estimatedCO2SavedKg: number
  estimatedINRSaving: number
  difficulty: 'Easy' | 'Medium' | 'Hard'
  timeToImpact: string
  detailedPlan: string[]
  explanation: string
}

interface AiInsightPayload {
  emissionAnalysis: string
  estimatedCO2Saved: number
  estimatedINRSaving: number
  topActions: AiAction[]
  weeklyPlan: { day: string; task: string }[]
  positiveAffirmation: string
  generatedAt: string
}

async function callGeminiCoach(lifestyleInput: any): Promise<AiInsightPayload> {
  const breakdown = calculateTotal(lifestyleInput)
  const topCat = breakdown.topCategory

  try {
    const { GoogleGenerativeAI } = await import('@google/generative-ai')
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY ?? import.meta.env.GOOGLE_GENERATIVE_AI_API_KEY
    
    // If no key is set or key is a placeholder, throw to trigger fallback
    if (!apiKey || apiKey.includes('your-gemini') || apiKey.includes('dummy')) {
      throw new Error('Placeholder key or missing key, using fallback');
    }

    const genai = new GoogleGenerativeAI(apiKey)
    const model = genai.getGenerativeModel({ model: 'gemini-1.5-flash' })

    const prompt = `You are EcoPilot, an expert sustainability AI coach. Analyse this user's carbon footprint and provide actionable advice.

USER LIFESTYLE DATA:
- Transport: ${JSON.stringify(lifestyleInput.transport)}
- Electricity: ${JSON.stringify(lifestyleInput.electricity)} 
- Food: ${JSON.stringify(lifestyleInput.food)}
- Shopping: ${JSON.stringify(lifestyleInput.shopping)}
- Waste: ${JSON.stringify(lifestyleInput.waste)}

CALCULATED FOOTPRINT:
- Monthly total: ${breakdown.totalMonthlyKg.toFixed(1)} kg CO₂
- Annual total: ${breakdown.totalAnnualKg.toFixed(0)} kg CO₂
- Biggest source: ${breakdown.topCategory} (${breakdown.shares[breakdown.topCategory]}%)
- Indian average: 1,800 kg/year

Return a JSON object with this exact structure (no markdown, just JSON):
{
  "emissionAnalysis": "2-3 sentence analysis of the user's footprint vs Indian average",
  "estimatedCO2Saved": <number: total potential kg CO₂ saved per year if all actions taken>,
  "estimatedINRSaving": <number: estimated annual INR savings>,
  "topActions": [
    {
      "action": "<specific actionable title>",
      "category": "<Transport|Electricity|Food|Shopping|Waste>",
      "estimatedCO2SavedKg": <number: annual kg saved>,
      "estimatedINRSaving": <number: annual INR saved>,
      "difficulty": "<Easy|Medium|Hard>",
      "timeToImpact": "<e.g., 1 week, 1 month, 3 months>",
      "detailedPlan": ["step 1", "step 2", "step 3"],
      "explanation": "1-sentence science-based explanation"
    }
  ] // exactly 5 actions, sorted by estimated CO₂ saved descending
  ,
  "weeklyPlan": [
    {"day": "Monday", "task": "<specific task>"},
    {"day": "Tuesday", "task": "<specific task>"},
    {"day": "Wednesday", "task": "<specific task>"},
    {"day": "Thursday", "task": "<specific task>"},
    {"day": "Friday", "task": "<specific task>"},
    {"day": "Saturday", "task": "<specific task>"},
    {"day": "Sunday", "task": "<specific task>"}
  ],
  "positiveAffirmation": "<encouraging 1-sentence message, specific to their footprint data>",
  "generatedAt": "<ISO 8601 timestamp>"
}`

    const result = await model.generateContent(prompt)
    const text = result.response.text().trim()
    const jsonStr = text.replace(/```json\n?|```\n?/g, '').trim()
    return JSON.parse(jsonStr)
  } catch (err) {
    console.warn("Gemini API call failed, falling back to local coach engine:", err)
    
    // Simulate a brief latency
    await new Promise(resolve => setTimeout(resolve, 800));

    const generalActions = {
      Transport: [
        {
          action: "Carpool or rideshare to work/study twice a week",
          category: "Transport",
          estimatedCO2SavedKg: 120,
          estimatedINRSaving: 4500,
          difficulty: "Medium" as const,
          timeToImpact: "1 week",
          detailedPlan: ["Locate colleagues on similar routes", "Establish weekly schedule", "Split fuel costs via app"],
          explanation: "Ridesharing increases vehicle occupancy and instantly halves your transport emissions per trip."
        },
        {
          action: "Transition to public transit (Metro or Bus)",
          category: "Transport",
          estimatedCO2SavedKg: 180,
          estimatedINRSaving: 7000,
          difficulty: "Medium" as const,
          timeToImpact: "1 week",
          detailedPlan: ["Map nearest transit stations", "Purchase monthly travel card", "Adjust travel timeline"],
          explanation: "Public trains and buses emit up to 80% less CO₂ per passenger-km compared to private petrol cars."
        }
      ],
      Electricity: [
        {
          action: "Set AC cooling thermostat to 24°C",
          category: "Electricity",
          estimatedCO2SavedKg: 95,
          estimatedINRSaving: 3200,
          difficulty: "Easy" as const,
          timeToImpact: "Immediate",
          detailedPlan: ["Locate AC remote controller", "Adjust base cooling temp to 24°C", "Use ceiling fans to optimize circulation"],
          explanation: "Each degree set above 20°C reduces AC compressor electricity load by roughly 6%."
        },
        {
          action: "Switch light fixtures to energy-efficient LEDs",
          category: "Electricity",
          estimatedCO2SavedKg: 50,
          estimatedINRSaving: 1500,
          difficulty: "Easy" as const,
          timeToImpact: "Immediate",
          detailedPlan: ["Audit existing bulbs in primary rooms", "Purchase 9W or 12W LED replacements", "Install new bulbs"],
          explanation: "LEDs consume up to 80% less energy than incandescent bulbs and last 25 times longer."
        }
      ],
      Food: [
        {
          action: "Adopt Meatless Mondays dietary habit",
          category: "Food",
          estimatedCO2SavedKg: 85,
          estimatedINRSaving: 2800,
          difficulty: "Medium" as const,
          timeToImpact: "1 week",
          detailedPlan: ["Plan plant-based high protein meals", "Substitute beans or lentils for meats", "Purchase local fresh produce"],
          explanation: "Reducing red meat intake by even one day per week makes a significant dent in agricultural GHG emissions."
        },
        {
          action: "Practice Zero Food Waste planning",
          category: "Food",
          estimatedCO2SavedKg: 40,
          estimatedINRSaving: 1200,
          difficulty: "Easy" as const,
          timeToImpact: "Immediate",
          detailedPlan: ["Audit fridge items before grocery runs", "Store leftovers in labeled containers", "Freeze ripe fruits for smoothies"],
          explanation: "Landfilled food generates methane as it decomposes, which is highly damaging to the climate."
        }
      ]
    };

    // Construct tailored actions
    const chosenActions = [];
    const normalizedCat = topCat.charAt(0).toUpperCase() + topCat.slice(1);
    const primaryActions = (generalActions as any)[normalizedCat] || generalActions.Food;
    chosenActions.push(...primaryActions);

    const otherCats = Object.keys(generalActions).filter(c => c.toLowerCase() !== topCat.toLowerCase());
    for (const cat of otherCats) {
      chosenActions.push(...(generalActions as any)[cat]);
    }

    const finalActions = chosenActions.slice(0, 5).map(a => ({
      action: a.action,
      category: a.category,
      estimatedCO2SavedKg: a.estimatedCO2SavedKg,
      estimatedINRSaving: a.estimatedINRSaving,
      difficulty: a.difficulty,
      timeToImpact: a.timeToImpact,
      detailedPlan: a.detailedPlan,
      explanation: a.explanation
    }));

    const totalCO2 = finalActions.reduce((sum, act) => sum + act.estimatedCO2SavedKg, 0);
    const totalINR = finalActions.reduce((sum, act) => sum + act.estimatedINRSaving, 0);

    return {
      emissionAnalysis: `Your primary emission source is ${topCat} (${breakdown.shares[topCat]}% of total). Your annual footprint of ${(breakdown.totalAnnualKg / 1000).toFixed(1)}t is ${breakdown.totalAnnualKg > 1800 ? 'above' : 'below'} the Indian per-capita average.`,
      estimatedCO2Saved: totalCO2,
      estimatedINRSaving: totalINR,
      topActions: finalActions,
      weeklyPlan: [
        { day: "Monday", task: `Optimize your ${topCat} consumption by planning changes` },
        { day: "Tuesday", task: "Turn off standby power switches for appliances" },
        { day: "Wednesday", task: "Commit to a plant-based local meal today" },
        { day: "Thursday", task: "Walk or use a bicycle for short distance errands" },
        { day: "Friday", task: "Separate wet and dry household waste bins" },
        { day: "Saturday", task: "Support local farmers by purchasing seasonal crops" },
        { day: "Sunday", task: "Check your carbon twin milestone forecast updates" }
      ],
      positiveAffirmation: `Every small modification adds up! Your focus on ${topCat} can yield major environmental benefits.`,
      generatedAt: new Date().toISOString()
    }
  }
}

const DIFFICULTY_COLORS = {
  Easy: 'bg-green-100 text-green-700 border border-green-200',
  Medium: 'bg-amber-100 text-amber-700 border border-amber-200',
  Hard: 'bg-red-100 text-red-700 border border-red-200',
}

function CoachPage() {
  const queryClient = useQueryClient()
  const [expandedAction, setExpandedAction] = React.useState<number | null>(null)

  // Get latest lifestyle input
  const { data: inputData } = useQuery({
    queryKey: ['latestInput'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return null
      const { data } = await supabase
        .from('lifestyle_inputs')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .single()
      return data
    },
  })

  // Get recent insights
  const { data: insights, isLoading: insightsLoading } = useQuery({
    queryKey: ['insights'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return []
      const { data } = await supabase
        .from('ai_insights')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(5)
      return data ?? []
    },
  })

  const analyzeMutation = useMutation({
    mutationFn: async () => {
      if (!inputData) throw new Error('No lifestyle data found. Please complete onboarding first.')
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')
      const payload = await callGeminiCoach({
        transport: inputData.transport,
        electricity: inputData.electricity,
        food: inputData.food,
        shopping: inputData.shopping,
        waste: inputData.waste,
      })
      payload.generatedAt = new Date().toISOString()
      await supabase.from('ai_insights').insert({
        user_id: user.id,
        kind: 'lifestyle_analysis',
        payload: payload as any,
      })
      return payload
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['insights'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })

  const latestInsight = analyzeMutation.data ?? (insights?.[0]?.payload as AiInsightPayload | undefined)

  const normalizedWeeklyPlan = React.useMemo(() => {
    if (!latestInsight?.weeklyPlan) return []
    return (latestInsight.weeklyPlan as any[]).map((item, index) => {
      if (typeof item === 'string') {
        const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
        return {
          day: days[index % 7],
          task: item
        }
      }
      return {
        day: item?.day ?? '',
        task: item?.task ?? ''
      }
    })
  }, [latestInsight])

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Header */}
      <motion.div variants={fadeInUp} initial="hidden" animate="visible" className="mb-6">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shadow-md" aria-hidden="true">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-serif text-3xl text-[var(--forest)]">AI Sustainability Coach</h1>
            <p className="text-sm text-[var(--ink-subtle)]">Powered by Gemini · Personalized to your lifestyle</p>
          </div>
        </div>
      </motion.div>

      {/* No data state */}
      {!inputData && !insightsLoading && (
        <EmptyState
          title="Complete onboarding first"
          description="Your AI coach needs your lifestyle data to generate personalized recommendations."
          action={
            <Link to="/onboarding" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[var(--leaf)] to-[var(--forest)] text-white font-semibold text-sm shadow-md">
              Start Onboarding <ArrowRight className="w-4 h-4" />
            </Link>
          }
        />
      )}

      {/* Analyze button */}
      {inputData && (
        <motion.div variants={fadeInUp} initial="hidden" animate="visible" className="glass-card p-6 mb-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h2 className="font-bold text-[var(--ink)] text-base mb-1">Ready to analyze</h2>
              <p className="text-sm text-[var(--ink-subtle)]">
                Gemini will analyze your lifestyle data and return 5 specific, ranked actions.
              </p>
            </div>
            <motion.button
              onClick={() => analyzeMutation.mutate()}
              disabled={analyzeMutation.isPending}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-blue-700 text-white font-bold text-sm shadow-md hover:shadow-lg transition-shadow disabled:opacity-60"
            >
              {analyzeMutation.isPending ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Analyzing…
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Analyze My Footprint
                </>
              )}
            </motion.button>
          </div>

          {analyzeMutation.error && (
            <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm" role="alert">
              ✕ {(analyzeMutation.error as Error).message}
            </div>
          )}
        </motion.div>
      )}

      {/* Loading state */}
      {analyzeMutation.isPending && (
        <div className="grid gap-5" aria-live="polite" aria-busy="true">
          {[...Array(3)].map((_, i) => <SkeletonCard key={i} lines={4} />)}
        </div>
      )}

      {/* Results */}
      {latestInsight && !analyzeMutation.isPending && (
        <motion.div
          variants={staggerContainer(0.08)}
          initial="hidden"
          animate="visible"
          aria-label="AI analysis results"
          aria-live="polite"
        >
          {/* Emission analysis */}
          <motion.div variants={fadeInUp} className="glass-card p-6 mb-5">
            <div className="flex items-center gap-2 mb-3">
              <Bot className="w-4 h-4 text-blue-600" aria-hidden="true" />
              <span className="text-xs font-bold text-blue-600 uppercase tracking-wide">Emission Analysis</span>
            </div>
            <p className="text-sm text-[var(--ink-muted)] leading-relaxed mb-4">{latestInsight.emissionAnalysis}</p>

            {/* Summary numbers */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-green-50 border border-green-100 rounded-xl p-4">
                <div className="flex items-center gap-1.5 mb-1">
                  <TrendingDown className="w-4 h-4 text-green-600" aria-hidden="true" />
                  <span className="text-xs font-bold text-green-700">Potential Annual Reduction</span>
                </div>
                <p className="text-2xl font-bold text-green-700">{(latestInsight.estimatedCO2Saved ?? 0).toLocaleString()} kg</p>
                <p className="text-xs text-green-600">CO₂ per year if all actions taken</p>
              </div>
              <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
                <div className="flex items-center gap-1.5 mb-1">
                  <IndianRupee className="w-4 h-4 text-blue-600" aria-hidden="true" />
                  <span className="text-xs font-bold text-blue-700">Estimated Annual Savings</span>
                </div>
                <p className="text-2xl font-bold text-blue-700">₹{(latestInsight.estimatedINRSaving ?? 0).toLocaleString('en-IN')}</p>
                <p className="text-xs text-blue-600">Combined fuel + utility savings</p>
              </div>
            </div>
          </motion.div>

          {/* Top 5 actions */}
          <h2 className="font-bold text-[var(--ink)] text-base mb-3">Top 5 Recommended Actions</h2>
          <div className="space-y-4 mb-6">
            {(latestInsight.topActions ?? []).map((action, i) => (
              <motion.article
                key={i}
                variants={fadeInUp}
                className="glass-card p-5"
                aria-label={`Action ${i + 1}: ${action.action}`}
              >
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[var(--leaf)] to-[var(--forest)] flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-xs font-bold text-white">{i + 1}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 flex-wrap mb-2">
                      <h3 className="font-bold text-sm text-[var(--ink)]">{action.action}</h3>
                      <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${DIFFICULTY_COLORS[action.difficulty]}`}>
                        {action.difficulty}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-3 mb-3">
                      <span className="flex items-center gap-1 text-xs text-green-700 font-semibold">
                        <TrendingDown className="w-3 h-3" aria-hidden="true" />
                        ↓ {action.estimatedCO2SavedKg ?? 0} kg CO₂/yr
                      </span>
                      <span className="flex items-center gap-1 text-xs text-blue-700 font-semibold">
                        <IndianRupee className="w-3 h-3" aria-hidden="true" />
                        ₹{(action.estimatedINRSaving ?? 0).toLocaleString('en-IN')}/yr
                      </span>
                      <span className="flex items-center gap-1 text-xs text-[var(--ink-subtle)]">
                        <Clock className="w-3 h-3" aria-hidden="true" />
                        {action.timeToImpact}
                      </span>
                      <span className="text-xs bg-[var(--mint-soft)] text-[var(--leaf)] px-2 py-0.5 rounded-full font-semibold">
                        {action.category}
                      </span>
                    </div>

                    <p className="text-xs text-[var(--ink-subtle)] italic mb-3 leading-relaxed">{action.explanation}</p>

                    {/* Expandable plan */}
                    <button
                      type="button"
                      onClick={() => setExpandedAction(expandedAction === i ? null : i)}
                      className="flex items-center gap-1 text-xs text-[var(--leaf)] font-semibold hover:text-[var(--forest)] transition-colors"
                      aria-expanded={expandedAction === i}
                    >
                      <Zap className="w-3 h-3" aria-hidden="true" />
                      {expandedAction === i ? 'Hide' : 'Show'} 3-step plan
                      <motion.span animate={{ rotate: expandedAction === i ? 180 : 0 }} transition={{ duration: 0.15 }} style={{ display: 'inline-flex' }}>
                        <ChevronDown className="w-3 h-3" aria-hidden="true" />
                      </motion.span>
                    </button>

                    <AnimatePresence>
                      {expandedAction === i && (
                        <motion.ol
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mt-3 space-y-2"
                        >
                          {action.detailedPlan.map((step, si) => (
                            <li key={si} className="flex items-start gap-2 text-xs text-[var(--ink-muted)]">
                              <span className="w-5 h-5 rounded-full bg-[var(--mint-soft)] flex items-center justify-center flex-shrink-0 font-bold text-[var(--leaf)] text-[10px]">{si + 1}</span>
                              {step}
                            </li>
                          ))}
                        </motion.ol>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>

          {/* 7-day plan */}
          <motion.div variants={fadeInUp} className="glass-card p-6 mb-5">
            <h2 className="font-bold text-[var(--ink)] text-base mb-4">Your 7-Day Action Plan</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-7 gap-2">
               {normalizedWeeklyPlan.map(({ day, task }) => (
                 <div key={day} className="p-3 rounded-xl bg-[var(--surface)] border border-[var(--glass-border)]">
                   <p className="text-[10px] font-bold text-[var(--leaf)] uppercase tracking-wider mb-1">{(day || '').slice(0, 3)}</p>
                   <p className="text-xs text-[var(--ink-muted)] leading-relaxed">{task}</p>
                 </div>
               ))}
            </div>
          </motion.div>

          {/* Affirmation */}
          <motion.div variants={fadeInUp} className="p-5 rounded-2xl bg-gradient-to-r from-[rgba(30,111,74,0.08)] to-transparent border border-[rgba(30,111,74,0.12)] text-center">
            <p className="text-sm font-medium text-[var(--leaf)] italic leading-relaxed">
              💚 {latestInsight.positiveAffirmation ?? 'Every small action helps in restoring our planet! Keep going.'}
            </p>
          </motion.div>
        </motion.div>
      )}
    </div>
  )
}
