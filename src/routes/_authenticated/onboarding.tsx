import React from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { motion, AnimatePresence } from 'framer-motion'
import { useMutation } from '@tanstack/react-query'
import { z } from 'zod'
import {
  Car, Zap, Utensils, ShoppingBag, Trash2,
  ChevronRight, ChevronLeft, Check, Leaf,
} from 'lucide-react'
import { supabase } from '#/lib/supabase'
import { calculateTotal } from '#/lib/carbon/total'
import { calculateScore } from '#/lib/carbon/score'
import { fadeInUp } from '#/lib/design-tokens'

export const Route = createFileRoute('/_authenticated/onboarding')({
  component: OnboardingPage,
  head: () => ({ meta: [{ title: 'Onboarding – EcoPilot AI' }] }),
})

const STEPS = [
  { id: 'transport',   label: 'Transport',    icon: Car,         color: 'from-[var(--leaf)] to-[var(--forest)]' },
  { id: 'electricity', label: 'Electricity',  icon: Zap,         color: 'from-amber-400 to-amber-600' },
  { id: 'food',        label: 'Food & Diet',  icon: Utensils,    color: 'from-orange-400 to-orange-600' },
  { id: 'shopping',    label: 'Shopping',     icon: ShoppingBag, color: 'from-blue-400 to-blue-600' },
  { id: 'waste',       label: 'Waste',        icon: Trash2,      color: 'from-rose-400 to-rose-600' },
]

type FormData = {
  transport: {
    mode: 'none' | 'metro' | 'bus' | 'bicycle' | 'ev' | 'petrol' | 'diesel'
    weeklyKm: number
    flightsPerYear: number
  }
  electricity: {
    monthlyKwh: number
    source: 'grid' | 'solar' | 'renewable'
    hasAc: boolean
  }
  food: {
    dietType: 'vegan' | 'vegetarian' | 'mixed' | 'non-veg' | 'heavy-meat'
    foodWastePercent: number
    localFoodPercent: number
  }
  shopping: {
    electronics: number
    clothing: number
    luxury: number
    online_order: number
    furniture: number
  }
  waste: {
    weeklyPlasticKg: number
    weeklyLandfillKg: number
    recyclingPercent: number
    composts: boolean
  }
}

const INITIAL_FORM: FormData = {
  transport: { mode: 'petrol', weeklyKm: 100, flightsPerYear: 0 },
  electricity: { monthlyKwh: 200, source: 'grid', hasAc: false },
  food: { dietType: 'mixed', foodWastePercent: 15, localFoodPercent: 30 },
  shopping: { electronics: 1, clothing: 5, luxury: 0, online_order: 10, furniture: 0 },
  waste: { weeklyPlasticKg: 0.5, weeklyLandfillKg: 2, recyclingPercent: 20, composts: false },
}

function OnboardingPage() {
  const [step, setStep] = React.useState(0)
  const [form, setForm] = React.useState<FormData>(INITIAL_FORM)
  const navigate = useNavigate()

  const updateField = (section: keyof FormData, key: string, value: any) => {
    setForm(f => ({ ...f, [section]: { ...f[section], [key]: value } }))
  }

  const saveMutation = useMutation({
    mutationFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      // Save lifestyle inputs
      const { error: inputError } = await supabase.from('lifestyle_inputs').insert({
        user_id: user.id,
        transport: form.transport as any,
        electricity: form.electricity as any,
        food: form.food as any,
        shopping: form.shopping as any,
        waste: form.waste as any,
      })
      if (inputError) throw inputError

      // Calculate and save carbon record
      const breakdown = calculateTotal(form)
      const today = new Date().toISOString().split('T')[0]
      const monthStart = today.slice(0, 7) + '-01'

      await supabase.from('carbon_records').insert({
        user_id: user.id,
        period_start: monthStart,
        period_end: today,
        transport_kg: breakdown.transport.monthlyKg,
        electricity_kg: breakdown.electricity.monthlyKg,
        food_kg: breakdown.food.monthlyKg,
        shopping_kg: breakdown.shopping.monthlyKg,
        waste_kg: breakdown.waste.monthlyKg,
        total_kg: breakdown.totalMonthlyKg,
      })

      // Save score
      const score = calculateScore({
        transportAnnualKg: breakdown.transport.annualKg,
        electricityAnnualKg: breakdown.electricity.annualKg,
        foodAnnualKg: breakdown.food.annualKg,
        shoppingAnnualKg: breakdown.shopping.annualKg,
        wasteAnnualKg: breakdown.waste.annualKg,
      })
      await supabase.from('score_history').insert({
        user_id: user.id,
        score: score.score,
        tier: score.tier,
      })

      // Mark profile as onboarded
      await supabase.from('profiles').upsert({ id: user.id, onboarded_at: new Date().toISOString() })

      return { breakdown, score }
    },
    onSuccess: () => navigate({ to: '/dashboard' }),
  })

  const isLastStep = step === STEPS.length - 1
  const currentStep = STEPS[step]

  return (
    <div className="min-h-screen bg-gradient-to-br from-[var(--cream)] to-[var(--mint-soft)] flex items-center justify-center p-8">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <motion.div variants={fadeInUp} initial="hidden" animate="visible" className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Leaf className="w-6 h-6 text-[var(--leaf)]" />
            <span className="font-serif text-2xl text-[var(--forest)]">EcoPilot AI</span>
          </div>
          <h1 className="font-serif text-3xl text-[var(--forest)] mb-2">Your Lifestyle Profile</h1>
          <p className="text-[var(--ink-subtle)] text-sm">Answer 5 quick questions to get your carbon footprint analysis</p>
        </motion.div>

        {/* Progress bar */}
        <div className="flex items-center gap-2 mb-8" role="progressbar" aria-valuenow={step + 1} aria-valuemin={1} aria-valuemax={STEPS.length} aria-label={`Step ${step + 1} of ${STEPS.length}`}>
          {STEPS.map((s, i) => {
            const Icon = s.icon
            return (
              <React.Fragment key={s.id}>
                <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  i < step
                    ? 'bg-[var(--leaf)] text-white'
                    : i === step
                    ? 'bg-[var(--forest)] text-white shadow-md'
                    : 'bg-[var(--surface)] text-[var(--ink-subtle)] border border-[var(--glass-border)]'
                }`}>
                  {i < step ? <Check className="w-3 h-3" /> : <Icon className="w-3 h-3" />}
                  <span className="hidden sm:inline">{s.label}</span>
                </div>
                {i < STEPS.length - 1 && (
                  <div className={`flex-1 h-0.5 transition-colors ${i < step ? 'bg-[var(--leaf)]' : 'bg-[var(--glass-border)]'}`} />
                )}
              </React.Fragment>
            )
          })}
        </div>

        {/* Form card */}
        <div className="glass-card p-8 mb-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              {/* Step icon */}
              <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${currentStep.color} flex items-center justify-center mb-4 shadow-md`} aria-hidden="true">
                <currentStep.icon className="w-6 h-6 text-white" />
              </div>

              <h2 className="font-bold text-xl text-[var(--ink)] mb-1">{currentStep.label}</h2>
              <p className="text-sm text-[var(--ink-subtle)] mb-6">
                {step === 0 && 'How do you usually get around?'}
                {step === 1 && 'Tell us about your home energy usage'}
                {step === 2 && 'What does your diet look like?'}
                {step === 3 && 'How often do you shop?'}
                {step === 4 && 'How do you handle household waste?'}
              </p>

              {/* STEP 0: Transport */}
              {step === 0 && (
                <div className="space-y-5">
                  <Select
                    id="transport-mode"
                    label="Primary transport mode"
                    value={form.transport.mode}
                    onChange={v => updateField('transport', 'mode', v)}
                    options={[
                      { value: 'none',    label: '🚶 Walk / No vehicle' },
                      { value: 'bicycle', label: '🚲 Bicycle' },
                      { value: 'metro',   label: '🚇 Metro / Train' },
                      { value: 'bus',     label: '🚌 Bus' },
                      { value: 'ev',      label: '⚡ Electric Vehicle' },
                      { value: 'petrol',  label: '🚗 Petrol Car' },
                      { value: 'diesel',  label: '🚗 Diesel Car' },
                    ]}
                  />
                  {form.transport.mode !== 'none' && form.transport.mode !== 'bicycle' && (
                    <RangeField
                      id="weekly-km"
                      label="Weekly distance"
                      value={form.transport.weeklyKm}
                      onChange={v => updateField('transport', 'weeklyKm', v)}
                      min={0} max={1000} step={10} unit="km/week"
                    />
                  )}
                  <RangeField
                    id="flights"
                    label="Domestic flights per year"
                    value={form.transport.flightsPerYear}
                    onChange={v => updateField('transport', 'flightsPerYear', v)}
                    min={0} max={20} step={1} unit="flights"
                  />
                </div>
              )}

              {/* STEP 1: Electricity */}
              {step === 1 && (
                <div className="space-y-5">
                  <RangeField
                    id="monthly-kwh"
                    label="Monthly electricity usage"
                    value={form.electricity.monthlyKwh}
                    onChange={v => updateField('electricity', 'monthlyKwh', v)}
                    min={0} max={1000} step={10} unit="kWh/month"
                  />
                  <Select
                    id="electricity-source"
                    label="Primary electricity source"
                    value={form.electricity.source}
                    onChange={v => updateField('electricity', 'source', v)}
                    options={[
                      { value: 'grid',      label: '🏭 State Grid (coal-heavy)' },
                      { value: 'solar',     label: '☀️ Rooftop Solar (partial)' },
                      { value: 'renewable', label: '🌿 Renewable tariff / 100% green' },
                    ]}
                  />
                  <Toggle
                    id="has-ac"
                    label="Do you have an air conditioner?"
                    value={form.electricity.hasAc}
                    onChange={v => updateField('electricity', 'hasAc', v)}
                  />
                </div>
              )}

              {/* STEP 2: Food */}
              {step === 2 && (
                <div className="space-y-5">
                  <Select
                    id="diet-type"
                    label="Diet type"
                    value={form.food.dietType}
                    onChange={v => updateField('food', 'dietType', v)}
                    options={[
                      { value: 'vegan',      label: '🌱 Vegan' },
                      { value: 'vegetarian', label: '🥦 Vegetarian' },
                      { value: 'mixed',      label: '🍽️ Mixed (occasional meat)' },
                      { value: 'non-veg',    label: '🍗 Non-vegetarian (regular)' },
                      { value: 'heavy-meat', label: '🥩 Heavy meat eater (daily)' },
                    ]}
                  />
                  <RangeField
                    id="food-waste"
                    label="Estimated food waste"
                    value={form.food.foodWastePercent}
                    onChange={v => updateField('food', 'foodWastePercent', v)}
                    min={0} max={50} step={5} unit="% of food wasted"
                  />
                  <RangeField
                    id="local-food"
                    label="Local / seasonal produce"
                    value={form.food.localFoodPercent}
                    onChange={v => updateField('food', 'localFoodPercent', v)}
                    min={0} max={100} step={5} unit="% of diet"
                  />
                </div>
              )}

              {/* STEP 3: Shopping */}
              {step === 3 && (
                <div className="space-y-5">
                  <RangeField id="electronics" label="Electronic devices bought per year"
                    value={form.shopping.electronics} onChange={v => updateField('shopping', 'electronics', v)}
                    min={0} max={10} step={1} unit="items/year" />
                  <RangeField id="clothing" label="Clothing items per year"
                    value={form.shopping.clothing} onChange={v => updateField('shopping', 'clothing', v)}
                    min={0} max={50} step={1} unit="items/year" />
                  <RangeField id="online-orders" label="Online orders per month"
                    value={form.shopping.online_order} onChange={v => updateField('shopping', 'online_order', v)}
                    min={0} max={50} step={1} unit="orders/month" />
                  <RangeField id="luxury" label="Luxury items per year"
                    value={form.shopping.luxury} onChange={v => updateField('shopping', 'luxury', v)}
                    min={0} max={10} step={1} unit="items/year" />
                </div>
              )}

              {/* STEP 4: Waste */}
              {step === 4 && (
                <div className="space-y-5">
                  <RangeField id="plastic-kg" label="Plastic waste per week"
                    value={form.waste.weeklyPlasticKg} onChange={v => updateField('waste', 'weeklyPlasticKg', v)}
                    min={0} max={5} step={0.1} unit="kg/week" />
                  <RangeField id="landfill-kg" label="General waste (landfill) per week"
                    value={form.waste.weeklyLandfillKg} onChange={v => updateField('waste', 'weeklyLandfillKg', v)}
                    min={0} max={10} step={0.5} unit="kg/week" />
                  <RangeField id="recycling" label="Recycling rate"
                    value={form.waste.recyclingPercent} onChange={v => updateField('waste', 'recyclingPercent', v)}
                    min={0} max={100} step={5} unit="% of waste" />
                  <Toggle id="composts" label="Do you compost food waste?"
                    value={form.waste.composts} onChange={v => updateField('waste', 'composts', v)} />
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Error */}
        {saveMutation.error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm" role="alert">
            ✕ {(saveMutation.error as Error).message}
          </div>
        )}

        {/* Navigation */}
        <div className="flex gap-3">
          {step > 0 && (
            <button
              onClick={() => setStep(s => s - 1)}
              className="flex items-center gap-2 px-5 py-3 rounded-xl border border-[var(--glass-border)] bg-[var(--surface)] text-[var(--ink)] font-semibold text-sm hover:bg-[var(--accent)] transition-colors"
              aria-label="Go to previous step"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              Back
            </button>
          )}
          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            onClick={() => isLastStep ? saveMutation.mutate() : setStep(s => s + 1)}
            disabled={saveMutation.isPending}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-[var(--leaf)] to-[var(--forest)] text-white font-bold text-sm shadow-md hover:shadow-lg transition-shadow disabled:opacity-60"
          >
            {saveMutation.isPending ? (
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : isLastStep ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                Calculate My Footprint
              </>
            ) : (
              <>
                Next: {STEPS[step + 1]?.label}
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </>
            )}
          </motion.button>
        </div>
      </div>
    </div>
  )
}

// ── Reusable form field components ────────────────────────────────────

interface SelectProps { id: string; label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[] }
function Select({ id, label, value, onChange, options }: SelectProps) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-[var(--ink)] mb-1.5">{label}</label>
      <select
        id={id}
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full py-2.5 px-3 text-sm rounded-xl border border-[var(--glass-border)] bg-[var(--surface)] focus:outline-none focus:ring-2 focus:ring-[var(--leaf)] focus:border-transparent text-[var(--ink)]"
      >
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  )
}

interface RangeFieldProps { id: string; label: string; value: number; onChange: (v: number) => void; min: number; max: number; step: number; unit: string }
function RangeField({ id, label, value, onChange, min, max, step, unit }: RangeFieldProps) {
  return (
    <div>
      <div className="flex justify-between items-baseline mb-1.5">
        <label htmlFor={id} className="text-sm font-semibold text-[var(--ink)]">{label}</label>
        <span className="text-sm font-bold text-[var(--leaf)]">{value} {unit}</span>
      </div>
      <input
        type="range" id={id} min={min} max={max} step={step} value={value}
        onChange={e => onChange(parseFloat(e.target.value))}
        className="w-full h-2 rounded-full accent-[var(--leaf)] cursor-pointer"
        aria-label={`${label}: ${value} ${unit}`}
      />
      <div className="flex justify-between text-[10px] text-[var(--ink-subtle)] mt-1">
        <span>{min}</span>
        <span>{max} {unit}</span>
      </div>
    </div>
  )
}

interface ToggleProps { id: string; label: string; value: boolean; onChange: (v: boolean) => void }
function Toggle({ id, label, value, onChange }: ToggleProps) {
  return (
    <div className="flex items-center justify-between">
      <label htmlFor={id} className="text-sm font-semibold text-[var(--ink)]">{label}</label>
      <button
        type="button"
        id={id}
        role="switch"
        aria-checked={value}
        onClick={() => onChange(!value)}
        className={`relative w-12 h-6 rounded-full transition-colors ${value ? 'bg-[var(--leaf)]' : 'bg-gray-200'}`}
      >
        <span
          className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${value ? 'translate-x-7' : 'translate-x-1'}`}
          aria-hidden="true"
        />
      </button>
    </div>
  )
}
