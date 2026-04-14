'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Zap, Check } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useLanguage } from '@/contexts/LanguageContext'

type PaywallContext = 'limit' | 'debate' | 'voice'

interface PaywallModalProps {
  isOpen: boolean
  onClose: () => void
  used: number
  limit: number
  isLoggedIn: boolean
  context?: PaywallContext
}

export default function PaywallModal({ isOpen, onClose, used, limit, isLoggedIn, context = 'limit' }: PaywallModalProps) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const { t } = useLanguage()

  async function handleUpgrade() {
    setLoading(true)
    try {
      const res = await fetch('/api/stripe/checkout', { method: 'POST' })
      const data = await res.json() as { url?: string; error?: string }
      if (data.url) {
        window.location.href = data.url
      } else if (res.status === 401) {
        router.push('/auth/login')
      }
    } catch {
      // Silent fail — user can retry
    } finally {
      setLoading(false)
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center px-4 pb-4 sm:pb-0"
          onClick={onClose}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-sm rounded-card bg-[#1a1b1c] border border-white/10 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-7 h-7 rounded-full bg-white/8 flex items-center justify-center text-white/40 hover:text-white/70 hover:bg-white/12 transition-colors"
            >
              <X size={14} />
            </button>

            {/* Icon */}
            <div className="w-12 h-12 rounded-xl bg-volt/15 border border-volt/30 flex items-center justify-center mb-4">
              <Zap size={22} className="text-volt" fill="currentColor" />
            </div>

            <h2 className="text-lg font-extrabold text-white mb-1">
              {context === 'debate'
                ? t.paywallContext.debateTitle
                : context === 'voice'
                ? t.paywallContext.voiceTitle
                : t.paywall.title}
            </h2>
            <p className="text-sm text-white/50 mb-5">
              {context === 'debate'
                ? t.paywallContext.debateSubtitle
                : context === 'voice'
                ? t.paywallContext.voiceSubtitle
                : t.paywall.subtitle(used, limit)}
            </p>

            {/* Price */}
            <div className="flex items-baseline gap-1 mb-5">
              <span className="text-3xl font-extrabold text-white">$9</span>
              <span className="text-sm text-white/40">{t.pricing.perMonth}</span>
            </div>

            {/* Features */}
            <ul className="space-y-2.5 mb-6">
              {(t.paywall.proFeatures as string[]).map((f: string) => (
                <li key={f} className="flex items-center gap-2.5">
                  <div className="w-4 h-4 rounded-full bg-volt/20 flex items-center justify-center flex-shrink-0">
                    <Check size={10} className="text-volt" strokeWidth={3} />
                  </div>
                  <span className="text-sm text-white/80">{f}</span>
                </li>
              ))}
            </ul>

            {/* CTAs */}
            <div className="space-y-2.5">
              <button
                onClick={handleUpgrade}
                disabled={loading}
                className="w-full py-3 rounded-pill bg-volt text-charcoal font-bold text-sm hover:bg-volt/90 active:scale-[0.98] transition-all disabled:opacity-50"
              >
                {loading ? t.paywall.upgrading : t.paywall.upgradeBtn}
              </button>

              {!isLoggedIn && (
                <button
                  onClick={() => router.push('/auth/login')}
                  className="w-full py-3 rounded-pill bg-white/5 border border-white/10 text-white/70 font-semibold text-sm hover:bg-white/10 active:scale-[0.98] transition-all"
                >
                  {t.paywall.loginSignup}
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
