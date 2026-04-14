'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import PersonaAvatar from '@/components/chat/PersonaAvatar'
import { useLanguage } from '@/contexts/LanguageContext'
import type { PersonaId } from '@/lib/personas'

// Colors match DESIGN.md persona signature tones
const PERSONA_ACCENT: Record<PersonaId, string> = {
  christal: '#A78BFA',
  jason: '#34D399',
  marshall: '#F59E0B',
}

// Day-of-year → stable rotation. 9 tips total (3 personas × 3 tips).
function getDayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0)
  const diff = date.getTime() - start.getTime()
  return Math.floor(diff / 86400000)
}

export default function DailyBriefCard() {
  const { t } = useLanguage()

  const { persona, tip, byLabel } = useMemo(() => {
    const day = getDayOfYear(new Date())
    const personas: PersonaId[] = ['christal', 'jason', 'marshall']
    const personaIdx = day % 3
    const tipIdx = Math.floor(day / 3) % 3
    const p = personas[personaIdx]
    const tipsMap = t.dailyBrief.tips
    const tips = p === 'christal' ? tipsMap.christal : p === 'jason' ? tipsMap.jason : tipsMap.marshall
    const byMap: Record<PersonaId, string> = {
      christal: t.dailyBrief.byChristal,
      jason: t.dailyBrief.byJason,
      marshall: t.dailyBrief.byMarshall,
    }
    return { persona: p, tip: tips[tipIdx], byLabel: byMap[p] }
  }, [t.dailyBrief])

  const accent = PERSONA_ACCENT[persona]

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="relative overflow-hidden rounded-card bg-white/5 border p-4"
      style={{ borderColor: `${accent}40` }}
    >
      <div
        className="absolute -top-10 -right-10 w-28 h-28 rounded-full blur-3xl pointer-events-none"
        style={{ backgroundColor: `${accent}20` }}
      />

      <div className="relative flex items-start gap-3">
        <PersonaAvatar personaId={persona} size={40} className="flex-shrink-0" />

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: accent }}>
              {t.dailyBrief.label}
            </span>
            <span className="text-[10px] text-white/30">·</span>
            <span className="text-[10px] text-white/40">{byLabel}</span>
          </div>

          <p className="text-sm text-white/90 leading-relaxed mb-2.5">
            “{tip}”
          </p>

          <Link
            href="/record"
            className="inline-flex items-center gap-1 text-xs font-semibold text-volt hover:text-volt/80 transition-colors"
          >
            {t.dailyBrief.cta}
            <ArrowRight size={12} />
          </Link>
        </div>
      </div>
    </motion.div>
  )
}
