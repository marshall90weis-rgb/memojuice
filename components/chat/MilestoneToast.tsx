'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { Trophy, X } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'
import { getMilestoneText, type MilestoneDef } from '@/lib/milestones'

interface MilestoneToastProps {
  milestone: MilestoneDef | null
  onDismiss: () => void
}

export default function MilestoneToast({ milestone, onDismiss }: MilestoneToastProps) {
  const { lang, t } = useLanguage()

  return (
    <AnimatePresence>
      {milestone && (
        <motion.div
          key={milestone.id}
          initial={{ scale: 0.85, opacity: 0, y: -12 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: -8 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="absolute left-3 right-3 top-3 z-50 rounded-2xl border bg-charcoal-light overflow-hidden"
          style={{
            borderColor: milestone.color,
            boxShadow: `0 0 28px ${milestone.color}55`,
          }}
        >
          <div className="flex items-center gap-3 px-4 py-3.5">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: `${milestone.color}20` }}
            >
              <Trophy size={20} style={{ color: milestone.color }} />
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-white/50 mb-0.5">
                {t.milestones.earned}
              </p>
              <p className="text-sm font-bold text-white leading-tight">
                {getMilestoneText(milestone.id, lang).title}
              </p>
              <p className="text-xs text-white/50 mt-0.5">
                {getMilestoneText(milestone.id, lang).subtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={onDismiss}
              className="w-7 h-7 rounded-full bg-white/8 flex items-center justify-center flex-shrink-0 hover:bg-white/15 transition-colors"
            >
              <X size={14} className="text-white/50" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
