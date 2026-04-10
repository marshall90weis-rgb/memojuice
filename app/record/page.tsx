'use client'

import { Suspense, useState, useCallback } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, Send } from 'lucide-react'
import Link from 'next/link'
import PersonaSelector from '@/components/persona/PersonaSelector'
import PersonaAvatar from '@/components/chat/PersonaAvatar'
import BottomNav from '@/components/ui/BottomNav'
import { getAllPersonas, getPersona } from '@/lib/personas'
import type { PersonaId } from '@/lib/personas'

type Stage = 'text' | 'sending'

function RecordContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const rawPersona = searchParams.get('persona')
  const initialPersona: PersonaId = (rawPersona === 'christal' || rawPersona === 'jason' || rawPersona === 'marshall')
    ? rawPersona
    : 'christal'

  const [stage, setStage] = useState<Stage>('text')
  const [selectedPersona, setSelectedPersona] = useState<PersonaId>(initialPersona)
  const [memoText, setMemoText] = useState('')
  const [error, setError] = useState<string | null>(null)

  const personas = getAllPersonas()
  const activePersona = getPersona(selectedPersona)

  // Submit idea → create new chat project → redirect to chat
  const handleSubmit = useCallback(async () => {
    if (!memoText.trim() || stage === 'sending') return

    setStage('sending')
    setError(null)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: memoText.trim() }),
      })

      if (!res.ok) {
        const text = await res.text().catch(() => '')
        let msg = '提交失败'
        try { msg = (JSON.parse(text) as { error?: string }).error ?? msg } catch { /* ignore */ }
        throw new Error(msg)
      }
      if (!res.body) throw new Error('提交失败')

      // Read the full SSE stream — wait for 'done' so all AI replies are saved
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
              // All AI replies are saved — navigate now
              if (targetProjectId) {
                router.push(`/chat/${targetProjectId}`)
              }
              return
            }
          } catch { continue }
        }
      }

      if (targetProjectId) {
        router.push(`/chat/${targetProjectId}`)
      } else {
        throw new Error('创建群聊失败，请重试')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '提交失败，请重试')
      setStage('text')
    }
  }, [memoText, stage, router])

  return (
    <div className="min-h-screen bg-charcoal">
      {/* Header */}
      <header className="px-5 pt-14 pb-4 flex items-center justify-between max-w-lg mx-auto">
        <Link href="/projects" className="w-10 h-10 rounded-full bg-white/8 flex items-center justify-center hover:bg-white/12 transition-colors">
          <ChevronLeft size={20} className="text-white" />
        </Link>

        <h1 className="text-sm font-bold text-white/60 uppercase tracking-widest">
          {stage === 'sending' ? '正在创建群聊...' : '分享你的想法'}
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
                  <p className="text-sm font-semibold text-white">三位合伙人同时分析</p>
                  <p className="text-xs text-white/40">提交后进入专属讨论群</p>
                </div>
              </div>

              {/* Text Input */}
              <div className="space-y-2">
                <p className="text-label uppercase tracking-widest text-white/40">你的想法</p>
                <textarea
                  value={memoText}
                  onChange={(e) => setMemoText(e.target.value)}
                  placeholder="描述你的副业想法、创业方向，或者任何你想探讨的问题..."
                  rows={6}
                  className="input-keep resize-none text-sm leading-relaxed"
                  autoFocus
                />
                <p className="text-xs text-white/25 text-right">{memoText.length} 字</p>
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

              {/* Submit */}
              <button
                onClick={handleSubmit}
                disabled={!memoText.trim()}
                className="w-full btn-primary py-4 text-base disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Send size={18} />
                开启群聊讨论
              </button>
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
              {/* Three avatars pulsing */}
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
                <p className="font-bold text-white text-lg">合伙人群正在创建...</p>
                <p className="text-sm text-white/40">三位合伙人即将为你分析这个想法</p>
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
