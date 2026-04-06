'use client'

import { Suspense, useState, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, Send } from 'lucide-react'
import Link from 'next/link'
import Recorder from '@/components/record/Recorder'
import PersonaSelector from '@/components/persona/PersonaSelector'
import PersonaCard from '@/components/persona/PersonaCard'
import BottomNav from '@/components/ui/BottomNav'
import { getAllPersonas, getPersona } from '@/lib/personas'
import type { PersonaId } from '@/lib/personas'
import type { InsightContent } from '@/types'

type Stage = 'record' | 'text' | 'generating' | 'result'

function RecordContent() {
  const searchParams = useSearchParams()
  const rawPersona = searchParams.get('persona')
  // Validate persona param against known IDs to prevent invalid state
  const initialPersona: PersonaId = (rawPersona === 'christal' || rawPersona === 'jason' || rawPersona === 'marshall')
    ? rawPersona
    : 'christal'

  // Default to 'text' for flash validation — voice recording hidden
  const [stage, setStage] = useState<Stage>('text')
  const [selectedPersona, setSelectedPersona] = useState<PersonaId>(initialPersona)
  const [memoText, setMemoText] = useState('')
  const [insight, setInsight] = useState<InsightContent | null>(null)
  const [error, setError] = useState<string | null>(null)

  const personas = getAllPersonas()

  const handleTranscript = useCallback((text: string) => {
    setMemoText(text)
    setStage('text')
  }, [])

  const generate = useCallback(async (personaOverride?: PersonaId) => {
    if (!memoText.trim()) return

    const personaId = personaOverride ?? selectedPersona

    setStage('generating')
    setError(null)
    if (personaOverride) setSelectedPersona(personaOverride)

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: memoText, persona: personaId }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error ?? 'Generation failed')
      }

      const data = await res.json()
      setInsight(data.insight)
      setStage('result')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
      setStage('text')
    }
  }, [memoText, selectedPersona])

  const reset = useCallback(() => {
    setStage('text')
    setMemoText('')
    setInsight(null)
    setError(null)
  }, [])

  const activePersona = getPersona(selectedPersona)

  return (
    <div className="min-h-screen bg-charcoal">
      {/* Header */}
      <header className="px-5 pt-14 pb-4 flex items-center justify-between max-w-lg mx-auto">
        <Link href="/" className="w-10 h-10 rounded-full bg-white/8 flex items-center justify-center hover:bg-white/12 transition-colors">
          <ChevronLeft size={20} className="text-white" />
        </Link>

        <h1 className="text-sm font-bold text-white/60 uppercase tracking-widest">
          {stage === 'text' && 'Your Idea'}
          {stage === 'generating' && `${activePersona.name} is thinking...`}
          {stage === 'result' && `${activePersona.name}'s Take`}
        </h1>

        {stage === 'text' ? (
          <div className="w-10" />
        ) : stage === 'generating' || stage === 'result' ? (
          <button
            onClick={reset}
            className="text-xs font-semibold text-volt/70 hover:text-volt uppercase tracking-widest transition-colors"
          >
            New
          </button>
        ) : null}
      </header>

      <main className="px-5 pb-4 max-w-lg mx-auto page-content">
        <AnimatePresence mode="wait">

          {/* Stage: Record */}
          {stage === 'record' && (
            <motion.div
              key="record"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center gap-8 pt-8"
            >
              <div className="text-center">
                <p className="text-white/50 text-sm">
                  Speak your idea raw. Don't filter it.
                </p>
              </div>

              <Recorder onTranscript={handleTranscript} />

              <div className="w-full mt-2">
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex-1 h-px bg-white/10" />
                  <span className="text-label uppercase tracking-widest text-white/30">or type it</span>
                  <div className="flex-1 h-px bg-white/10" />
                </div>
                <button
                  onClick={() => setStage('text')}
                  className="w-full py-3 rounded-btn bg-white/5 border border-white/10 text-white/50 text-sm hover:bg-white/8 hover:text-white/70 transition-colors"
                >
                  Type your idea instead
                </button>
              </div>
            </motion.div>
          )}

          {/* Stage: Text / Edit */}
          {stage === 'text' && (
            <motion.div
              key="text"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-5 pt-4"
            >
              {/* Persona Selector */}
              <div className="space-y-3">
                <p className="text-label uppercase tracking-widest text-white/40">Choose your partner</p>
                <PersonaSelector
                  personas={personas}
                  selected={selectedPersona}
                  onChange={(id) => setSelectedPersona(id as PersonaId)}
                />
              </div>

              {/* Text Input */}
              <div className="space-y-2">
                <p className="text-label uppercase tracking-widest text-white/40">Your idea</p>
                <textarea
                  value={memoText}
                  onChange={(e) => setMemoText(e.target.value)}
                  placeholder="Describe your side-hustle idea, problem you want to solve, or random thought..."
                  rows={6}
                  className="input-keep resize-none text-sm leading-relaxed"
                  autoFocus={!memoText}
                />
                <p className="text-xs text-white/25 text-right">{memoText.length} chars</p>
              </div>

              {error && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-sm text-red-400 text-center"
                >
                  {error}
                </motion.p>
              )}

              {/* Partner CTA */}
              <div
                className="rounded-card p-4 border flex items-center gap-3"
                style={{ borderColor: `${activePersona.color}30`, background: `${activePersona.color}08` }}
              >
                <span className="text-3xl">{activePersona.emoji}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-white text-sm">{activePersona.name}</p>
                  <p className="text-xs text-white/50 mt-0.5 truncate">{activePersona.tagline}</p>
                </div>
              </div>

              <button
                onClick={() => generate()}
                disabled={!memoText.trim()}
                className="w-full btn-primary py-4 text-base disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Send size={18} />
                Send to {activePersona.name}
              </button>

              {/* Re-record button hidden during flash validation */}
</motion.div>
          )}

          {/* Stage: Generating */}
          {stage === 'generating' && (
            <motion.div
              key="generating"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center pt-24 gap-8"
            >
              <div
                className="w-24 h-24 rounded-full flex items-center justify-center"
                style={{ background: `${activePersona.color}15`, border: `2px solid ${activePersona.color}40` }}
              >
                <span className="text-4xl">{activePersona.emoji}</span>
              </div>

              <div className="text-center space-y-2">
                <p className="font-bold text-white text-lg">{activePersona.name} is analyzing...</p>
                <p className="text-sm text-white/40">
                  {activePersona.id === 'jason'
                    ? 'Pulling live market data + building your strategy'
                    : activePersona.id === 'christal'
                    ? 'Building your 15-min action plan'
                    : 'Applying first principles to your idea'
                  }
                </p>
                {/* Time expectation — Jason takes longer due to market data fetch */}
                <p className="text-xs text-white/20">
                  {activePersona.id === 'jason' ? '通常需要 10-15 秒' : '通常需要 5-8 秒'}
                </p>
              </div>

              {/* Animated dots */}
              <div className="flex gap-2">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: activePersona.color }}
                    animate={{ scale: [0.5, 1, 0.5], opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
                  />
                ))}
              </div>
            </motion.div>
          )}

          {/* Stage: Result */}
          {stage === 'result' && insight && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-5 pt-4"
            >
              {/* Original memo preview */}
              <div className="rounded-btn p-3 bg-white/5 border border-white/8">
                <p className="text-label uppercase tracking-widest text-white/30 mb-1">Your memo</p>
                <p className="text-sm text-white/60 line-clamp-3">{memoText}</p>
              </div>

              {/* Persona cards */}
              <PersonaCard persona={activePersona} insight={insight} />

              <div className="space-y-2 pt-2">
                <p className="text-label uppercase tracking-widest text-white/30 text-center">Try another partner</p>
                <div className="flex gap-2">
                  {personas.filter((p) => p.id !== selectedPersona).map((p) => (
                    <button
                      key={p.id}
                      onClick={() => generate(p.id as PersonaId)}
                      className="flex-1 flex items-center justify-center gap-2 py-3 rounded-btn bg-white/5 border border-white/10 hover:bg-white/8 transition-colors text-sm font-medium text-white/60"
                    >
                      <span>{p.emoji}</span>
                      <span>{p.name}</span>
                    </button>
                  ))}
                </div>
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
