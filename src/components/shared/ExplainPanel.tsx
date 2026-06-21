import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, ExternalLink, FlaskConical, AlertCircle } from 'lucide-react'
import { withSourceUrl, type ExplanationRecord } from '#/lib/carbon/explainability'

interface ExplainPanelProps {
  explanation: ExplanationRecord
  /** Optional: CO₂ value to highlight */
  value?: number
  unit?: string
  className?: string
}

/**
 * Reusable "How was this calculated?" expandable panel.
 * Used throughout Dashboard, Analytics, Simulator, Carbon Twin, and Goals.
 */
export function ExplainPanel({ explanation, value, unit = 'kg CO₂', className = '' }: ExplainPanelProps) {
  const [open, setOpen] = React.useState(false)
  const panelId = React.useId()
  const enriched = withSourceUrl(explanation)

  return (
    <div className={className}>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="explain-trigger"
        aria-expanded={open}
        aria-controls={panelId}
      >
        <FlaskConical className="w-3 h-3" aria-hidden="true" />
        How was this calculated?
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.15 }}
          style={{ display: 'inline-flex' }}
        >
          <ChevronDown className="w-3 h-3" aria-hidden="true" />
        </motion.span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id={panelId}
            role="region"
            aria-label="Calculation explanation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
            style={{ overflow: 'hidden' }}
          >
            <div className="explain-panel">
              {/* Category breadcrumb */}
              <p className="text-[10px] font-bold text-[var(--leaf-muted)] uppercase tracking-wider mb-2">
                {enriched.category}
              </p>

              {/* Formula */}
              <div className="mb-3">
                <p className="text-xs text-[var(--ink-subtle)] font-semibold mb-1 uppercase tracking-wide">Formula Used</p>
                <code className="formula-pill whitespace-pre-wrap text-xs leading-relaxed block">
                  {enriched.formula}
                </code>
              </div>

              {/* Emission factor */}
              <div className="mb-3">
                <p className="text-xs text-[var(--ink-subtle)] font-semibold mb-1 uppercase tracking-wide">Emission Factor</p>
                <span className="factor-badge">
                  <AlertCircle className="w-3 h-3" aria-hidden="true" />
                  {enriched.factor}
                </span>
                <p className="text-[10px] text-[var(--ink-subtle)] mt-1">
                  Source: {enriched.factorSource}
                  {enriched.sourceUrl && (
                    <a
                      href={enriched.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 ml-1 text-[var(--leaf)] hover:text-[var(--leaf-light)]"
                      aria-label={`Source: ${enriched.factorSource} (opens in new tab)`}
                    >
                      <ExternalLink className="w-2.5 h-2.5" aria-hidden="true" />
                    </a>
                  )}
                </p>
              </div>

              {/* Why it matters */}
              <div>
                <p className="text-xs text-[var(--ink-subtle)] font-semibold mb-1 uppercase tracking-wide">Why This Matters</p>
                <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                  {enriched.whyItMatters}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
