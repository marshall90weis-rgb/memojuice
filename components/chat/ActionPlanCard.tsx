'use client'

import { motion } from 'framer-motion'
import { Zap } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'

export interface ActionPlanData {
  christal: string
  jason: string
  marshall: string
  roundId: string
}

interface ActionPlanCardProps {
  data: ActionPlanData
}

const PERSONA_CONFIG = {
  christal: { color: '#A78BFA', key: 'christal' as const },
  jason:    { color: '#34D399', key: 'jason' as const },
  marshall: { color: '#F59E0B', key: 'marshall' as const },
} as const

export function parseLines(text: string): string[] {
  return text
    .split('\n')
    .map((l) => l.replace(/^[·•\-\*]\s*/, '').trim())
    .filter(Boolean)
}

export default function ActionPlanCard({ data }: ActionPlanCardProps) {
  const { t } = useLanguage()

  const sections = (
    ['christal', 'jason', 'marshall'] as const
  ).filter((k) => data[k]?.trim())

  if (sections.length === 0) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="mx-0 mt-2 rounded-2xl border border-volt/20 bg-volt/5 overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center gap-2.5 px-4 py-3 border-b border-volt/15">
        <div className="w-6 h-6 rounded-full bg-volt/15 flex items-center justify-center">
          <Zap size={13} className="text-volt" />
        </div>
        <div>
          <p className="text-sm font-bold text-volt leading-tight">{t.actionPlan.title}</p>
          <p className="text-xs text-white/35">{t.actionPlan.subtitle}</p>
        </div>
      </div>

      {/* Sections */}
      <div className="divide-y divide-white/6">
        {sections.map((personaId) => {
          const config = PERSONA_CONFIG[personaId]
          const lines = parseLines(data[personaId])
          const label = t.actionPlan[config.key]

          return (
            <div key={personaId} className="px-4 py-3">
              <p
                className="text-xs font-semibold mb-2"
                style={{ color: config.color }}
              >
                {label}
              </p>
              <ul className="space-y-1.5">
                {lines.map((line, i) => (
                  <li key={i} className="flex gap-2 text-xs text-white/75 leading-relaxed">
                    <span
                      className="mt-1 w-1.5 h-1.5 rounded-full flex-shrink-0"
                      style={{ backgroundColor: config.color, opacity: 0.7 }}
                    />
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </div>
    </motion.div>
  )
}
