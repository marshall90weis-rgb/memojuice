'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Zap, MessageSquare, CheckCircle, ArrowRight } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useLanguage } from '@/contexts/LanguageContext'
import PersonaAvatar from '@/components/chat/PersonaAvatar'

const STORAGE_KEY = 'mj_welcome_seen'

export default function WelcomeModal() {
  const [isOpen, setIsOpen] = useState(false)
  const router = useRouter()
  const { t } = useLanguage()

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (!localStorage.getItem(STORAGE_KEY)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsOpen(true)
    }
  }, [])

  function dismiss() {
    localStorage.setItem(STORAGE_KEY, '1')
    setIsOpen(false)
  }

  function handleStart() {
    dismiss()
    router.push('/record')
  }

  const steps = [
    { icon: Zap, title: t.welcome.step1title, desc: t.welcome.step1desc },
    { icon: MessageSquare, title: t.welcome.step2title, desc: t.welcome.step2desc },
    { icon: CheckCircle, title: t.welcome.step3title, desc: t.welcome.step3desc },
  ]

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center px-4 pb-4 sm:pb-0"
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={dismiss} />

          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-sm rounded-card bg-[#1a1b1c] border border-white/10 p-6 shadow-2xl overflow-hidden"
          >
            {/* Glow */}
            <div className="absolute -top-12 -right-12 w-36 h-36 rounded-full bg-volt/8 blur-3xl pointer-events-none" />

            {/* Header */}
            <div className="relative flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-volt flex items-center justify-center">
                <Zap size={18} className="text-charcoal" fill="currentColor" />
              </div>
              <div>
                <p className="font-extrabold text-white text-base">
                  {t.welcome.title}
                </p>
              </div>
            </div>

            {/* Persona avatars */}
            <div className="flex justify-center -space-x-3 mb-5">
              {(['christal', 'jason', 'marshall'] as const).map((p) => (
                <PersonaAvatar key={p} personaId={p} size={40} className="ring-2 ring-[#1a1b1c]" />
              ))}
            </div>

            {/* Steps */}
            <div className="space-y-3.5 mb-6">
              {steps.map((step, i) => {
                const Icon = step.icon
                return (
                  <div key={i} className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-volt/10 border border-volt/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Icon size={14} className="text-volt" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">{step.title}</p>
                      <p className="text-xs text-white/45 mt-0.5">{step.desc}</p>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* CTA */}
            <button
              onClick={handleStart}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-pill bg-volt text-charcoal font-bold text-sm hover:bg-volt/90 active:scale-[0.98] transition-all"
            >
              {t.welcome.cta}
              <ArrowRight size={15} />
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
