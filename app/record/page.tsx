'use client'

import { Suspense, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, Send, Keyboard, Mic } from 'lucide-react'
import Link from 'next/link'
import PersonaAvatar from '@/components/chat/PersonaAvatar'
import Recorder from '@/components/record/Recorder'
import BottomNav from '@/components/ui/BottomNav'
import type { PersonaId } from '@/lib/personas'
import { useLanguage } from '@/contexts/LanguageContext'

type Stage = 'text' | 'sending'
type InputMode = 'text' | 'voice'

function RecordContent() {
  const router = useRouter()
  const [stage, setStage] = useState<Stage>('text')
  const [inputMode, setInputMode] = useState<InputMode>('text')
  const [memoText, setMemoText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const { lang, t } = useLanguage()

  // Recorder fills the text box with the transcript; user can still edit before submitting
  const handleTranscript = useCallback((text: string) => {
    setMemoText((prev) => (prev ? `${prev} ${text}` : text))
    setInputMode('text')
  }, [])

  // Submit idea → create new chat project → redirect to chat
  const handleSubmit = useCallback(async () => {
    if (!memoText.trim() || stage === 'sending') return

    setStage('sending')
    setError(null)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: memoText.trim(), lang }),
      })

      if (!res.ok) {
        const text = await res.text().catch(() => '')
        let msg = t.record.submitError
        try { msg = (JSON.parse(text) as { error?: string }).error ?? msg } catch { /* ignore */ }
        throw new Error(msg)
      }
      if (!res.body) throw new Error(t.record.submitError)

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let targetProjectId: string | null = null

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const parts = buffer.split('\n\n')
        buffer = parts.pop() ?? ''
        for (const part of parts) {
          const line = part.split('\n').find((l) => l.startsWith('data: '))
          if (!line) continue
          try {
            const event = JSON.parse(line.slice(6).trim()) as Record<string, unknown>
            if (event.type === 'init' && event.projectId) {
              targetProjectId = event.projectId as string
            }
            if (event.type === 'done') {
              if (targetProjectId) {
                router.push(`/chat?projectId=${targetProjectId}`)
              }
              return
            }
          } catch { continue }
        }
      }

      if (targetProjectId) {
        router.push(`/chat?projectId=${targetProjectId}`)
      } else {
        throw new Error(t.record.createError)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t.record.submitRetry)
      setStage('text')
    }
  }, [memoText, stage, router, lang, t.record.submitError, t.record.createError, t.record.submitRetry])

  return (
    <div className="min-h-screen bg-charcoal">
      {/* Header */}
      <header className="px-5 pt-14 pb-4 flex items-center justify-between max-w-lg mx-auto">
        <Link href="/projects" className="w-10 h-10 rounded-full bg-white/8 flex items-center justify-center hover:bg-white/12 transition-colors">
          <ChevronLeft size={20} className="text-white" />
        </Link>

        <h1 className="text-sm font-bold text-white/60 uppercase tracking-widest">
          {stage === 'sending' ? t.record.creating : t.record.shareIdea}
        </h1>

        <div className="w-10" />
      </header>

      <main className="px-5 pb-4 max-w-lg mx-auto">
        <AnimatePresence mode="wait">
          {stage === 'text' && (
            <motion.div
              key="text"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-5 pt-4"
            >
              {/* Group intro */}
              <div className="flex items-center gap-3 p-4 rounded-card bg-white/5 border border-white/8">
                <div className="flex -space-x-2">
                  {(['christal', 'jason', 'marshall'] as PersonaId[]).map((p) => (
                    <PersonaAvatar key={p} personaId={p} size={32} className="ring-2 ring-charcoal" />
                  ))}
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{t.record.partnersAnalyze}</p>
                  <p className="text-xs text-white/40">{t.record.enterGroup}</p>
                </div>
              </div>

              {/* Input Mode Toggle — text vs voice */}
              <div className="flex gap-1 p-1 rounded-full bg-white/5 w-fit mx-auto">
                {([
                  { id: 'text' as const, icon: Keyboard, label: t.voice.modeText },
                  { id: 'voice' as const, icon: Mic, label: t.voice.modeVoice },
                ]).map(({ id, icon: Icon, label }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setInputMode(id)}
                    className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-150
                      ${inputMode === id
                        ? 'bg-volt text-charcoal'
                        : 'text-white/50 hover:text-white/80'}`}
                  >
                    <Icon size={13} />
                    {label}
                  </button>
                ))}
              </div>

              {/* Input — either textarea or voice recorder */}
              {inputMode === 'text' ? (
                <div className="space-y-2">
                  <p className="text-label uppercase tracking-widest text-white/40">{t.record.yourIdea}</p>
                  <textarea
                    value={memoText}
                    onChange={(e) => setMemoText(e.target.value)}
                    placeholder={t.record.placeholder}
                    rows={6}
                    className="input-keep resize-none text-sm leading-relaxed"
                    autoFocus
                  />
                  <p className="text-xs text-white/25 text-right">{memoText.length} {t.record.chars}</p>
                </div>
              ) : (
                <div className="py-6">
                  <Recorder onTranscript={handleTranscript} />
                </div>
              )}

              {error && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-sm text-red-400 text-center"
                >
                  {error}
                </motion.p>
              )}

              {/* Submit — only shown in text mode; voice mode fills text then auto-switches */}
              {inputMode === 'text' && (
                <button
                  onClick={handleSubmit}
                  disabled={!memoText.trim()}
                  className="w-full btn-primary py-4 text-base disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Send size={18} />
                  {t.record.startDiscussion}
                </button>
              )}
            </motion.div>
          )}

          {stage === 'sending' && (
            <motion.div
              key="sending"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center pt-24 gap-8"
            >
              <div className="flex -space-x-4">
                {(['christal', 'jason', 'marshall'] as PersonaId[]).map((p, i) => (
                  <motion.div
                    key={p}
                    animate={{ scale: [0.9, 1.05, 0.9], opacity: [0.6, 1, 0.6] }}
                    transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.3 }}
                  >
                    <PersonaAvatar personaId={p} size={52} className="ring-3 ring-charcoal" />
                  </motion.div>
                ))}
              </div>
              <div className="text-center space-y-2">
                <p className="font-bold text-white text-lg">{t.record.creatingGroup}</p>
                <p className="text-sm text-white/40">{t.record.partnersWillAnalyze}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <BottomNav />
    </div>
  )
}

export default function RecordPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-charcoal flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-volt/30 border-t-volt animate-spin" />
      </div>
    }>
      <RecordContent />
    </Suspense>
  )
}
