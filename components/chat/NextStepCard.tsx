'use client'

import { motion } from 'framer-motion'
import { Zap, MessageSquare, Plus } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useLanguage } from '@/contexts/LanguageContext'
import ShareButton from '@/components/ui/ShareButton'

interface NextStepCardProps {
  projectId: string
  onReportBack: () => void
}

export default function NextStepCard({ projectId, onReportBack }: NextStepCardProps) {
  const router = useRouter()
  const { t } = useLanguage()

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
      className="rounded-card border border-volt/25 bg-volt/5 overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center gap-2.5 px-4 py-3 border-b border-volt/15">
        <div className="w-7 h-7 rounded-full bg-volt/15 flex items-center justify-center">
          <Zap size={14} className="text-volt" />
        </div>
        <p className="text-sm font-bold text-volt leading-tight">
          {t.nextStep.title}
        </p>
      </div>

      {/* Actions */}
      <div className="p-3 space-y-2">
        <button
          type="button"
          onClick={onReportBack}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-volt text-charcoal font-semibold text-sm hover:bg-volt-dark active:scale-[0.98] transition-all"
        >
          <MessageSquare size={16} />
          {t.nextStep.report}
        </button>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => router.push('/record')}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-white/6 border border-white/10 text-white/70 text-sm hover:bg-white/10 transition-colors"
          >
            <Plus size={14} />
            {t.nextStep.newProject}
          </button>

          <ShareButton projectId={projectId} />
        </div>
      </div>
    </motion.div>
  )
}
