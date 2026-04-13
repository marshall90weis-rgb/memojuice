'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Mail } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'

const STORAGE_KEY = 'mj_email_captured'
const DELAY_MS = 3000

export default function EmailCaptureModal() {
  const [isOpen, setIsOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const { t } = useLanguage()

  useEffect(() => {
    // Don't show if already captured or dismissed
    if (typeof window === 'undefined') return
    if (localStorage.getItem(STORAGE_KEY)) return

    const timer = setTimeout(() => setIsOpen(true), DELAY_MS)
    return () => clearTimeout(timer)
  }, [])

  function dismiss() {
    localStorage.setItem(STORAGE_KEY, 'dismissed')
    setIsOpen(false)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim()) return

    setLoading(true)
    try {
      await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), source: 'popup' }),
      })
      localStorage.setItem(STORAGE_KEY, 'captured')
      setDone(true)
      setTimeout(() => setIsOpen(false), 1500)
    } catch {
      // Silent fail — don't block the user
      dismiss()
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
          className="fixed inset-0 z-40 flex items-end sm:items-center justify-center px-4 pb-4 sm:pb-0"
        >
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={dismiss} />

          <motion.div
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-sm rounded-card bg-[#1a1b1c] border border-white/10 p-6 shadow-2xl"
          >
            <button
              onClick={dismiss}
              className="absolute top-4 right-4 w-7 h-7 rounded-full bg-white/8 flex items-center justify-center text-white/40 hover:text-white/70 transition-colors"
            >
              <X size={14} />
            </button>

            <div className="w-10 h-10 rounded-xl bg-volt/15 border border-volt/30 flex items-center justify-center mb-4">
              <Mail size={18} className="text-volt" />
            </div>

            {done ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-2"
              >
                <p className="text-base font-bold text-white mb-1">{t.emailCapture.received}</p>
                <p className="text-sm text-white/50">{t.emailCapture.willNotify}</p>
              </motion.div>
            ) : (
              <>
                <h3 className="text-base font-extrabold text-white mb-1">
                  {t.emailCapture.getReport}
                </h3>
                <p className="text-sm text-white/50 mb-4">
                  {t.emailCapture.leaveEmail}
                </p>

                <form onSubmit={handleSubmit} className="space-y-3">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    required
                    className="w-full px-4 py-2.5 rounded-card bg-white/5 border border-white/10 text-white placeholder-white/25 text-sm focus:outline-none focus:border-volt/50 transition-all"
                  />
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 rounded-pill bg-volt text-charcoal font-bold text-sm hover:bg-volt/90 active:scale-[0.98] transition-all disabled:opacity-50"
                  >
                    {loading ? t.emailCapture.submitting : t.emailCapture.subscribe}
                  </button>
                </form>

                <button
                  onClick={dismiss}
                  className="w-full mt-2 text-xs text-white/25 hover:text-white/40 transition-colors py-1"
                >
                  {t.emailCapture.noThanks}
                </button>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
