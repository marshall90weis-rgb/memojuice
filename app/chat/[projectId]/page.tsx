'use client'

import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, Users, Sparkles } from 'lucide-react'
import Link from 'next/link'
import ChatBubble from '@/components/chat/ChatBubble'
import MessageInput from '@/components/chat/MessageInput'
import PersonaAvatar from '@/components/chat/PersonaAvatar'
import ActionPlanCard from '@/components/chat/ActionPlanCard'
import TaskLanesPanel from '@/components/chat/TaskLanesPanel'
import TimelineHeader, { type TimelineHeaderData } from '@/components/chat/TimelineHeader'
import ShareButton from '@/components/ui/ShareButton'
import PaywallModal from '@/components/ui/PaywallModal'
import type { ActionPlanData } from '@/components/chat/ActionPlanCard'
import type { Message } from '@/components/chat/ChatBubble'
import type { PersonaId } from '@/lib/personas'
import { useLanguage } from '@/contexts/LanguageContext'
import { createBrowserClient } from '@supabase/ssr'

const PERSONA_IDS = ['christal', 'jason', 'marshall'] as const

// Streaming partial messages keyed by personaId
type StreamingMessages = Partial<Record<PersonaId, string>>

export default function ChatPage() {
  const params = useParams()
  const router = useRouter()
  const projectId = params.projectId as string
  const { lang, t } = useLanguage()

  const [messages, setMessages] = useState<Message[]>([])
  const [projectTitle, setProjectTitle] = useState('')
  const [replyTo, setReplyTo] = useState<Message | null>(null)
  const [typingPersonas, setTypingPersonas] = useState<Set<string>>(new Set())
  const [streamingMessages, setStreamingMessages] = useState<StreamingMessages>({})
  const [isSending, setIsSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [actionPlan, setActionPlan] = useState<ActionPlanData | null>(null)
  const [activeTab, setActiveTab] = useState<'chat' | 'tasks'>('chat')
  const [prefillText, setPrefillText] = useState('')
  const [paywallState, setPaywallState] = useState<{ open: boolean; used: number; limit: number; context: 'limit' | 'debate' | 'voice' }>({
    open: false,
    used: 0,
    limit: 3,
    context: 'limit',
  })
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [isPro, setIsPro] = useState(false)
  const [timeline, setTimeline] = useState<TimelineHeaderData | null>(null)

  const bottomRef = useRef<HTMLDivElement>(null)
  const messageMap = useRef<Map<string, Message>>(new Map())
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) setIsLoggedIn(true)
    })
    fetch('/api/usage')
      .then((r) => r.json())
      .then((d: { isPro?: boolean }) => setIsPro(!!d.isPro))
      .catch(() => { /* free by default */ })
  }, [])

  // Load messages + timeline on mount
  useEffect(() => {
    if (!projectId) return

    let cancelled = false

    async function loadMessages() {
      try {
        const r = await fetch(`/api/projects/${projectId}/messages`)
        const data = await r.json() as { messages?: Message[] }
        const msgs: Message[] = data.messages ?? []

        if (!cancelled) {
          setMessages(msgs)
          msgs.forEach((m) => messageMap.current.set(m.id, m))
          const firstUser = msgs.find((m) => m.role === 'user')
          if (firstUser) {
            setProjectTitle(firstUser.content.slice(0, 20) + (firstUser.content.length > 20 ? '...' : ''))
          }
        }
      } catch {
        if (!cancelled) setError(t.chat.loadError)
      }
    }

    async function loadTimeline() {
      try {
        const r = await fetch(`/api/projects/${projectId}/timeline`)
        const data = await r.json() as { timeline: TimelineHeaderData | null }
        if (!cancelled && data.timeline) setTimeline(data.timeline)
      } catch {
        // Non-critical — timeline is optional
      }
    }

    loadMessages()
    loadTimeline()
    return () => { cancelled = true }
  }, [projectId, t.chat.loadError])

  // Auto-scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, typingPersonas, streamingMessages, actionPlan])

  const handleSend = useCallback(async (text: string, targetPersona?: PersonaId) => {
    if (isSending) return
    setIsSending(true)
    setError(null)
    setActionPlan(null)

    // Abort any previous stream
    abortRef.current?.abort()
    const abort = new AbortController()
    abortRef.current = abort

    // Optimistic user message
    const tempId = `__temp_${Date.now()}`
    const tempUserMsg: Message = {
      id: tempId,
      role: 'user',
      content: text,
      reply_to: replyTo?.id ?? null,
      created_at: new Date().toISOString(),
    }
    setMessages((prev) => [...prev, tempUserMsg])

    const respondingPersonas = targetPersona ? [targetPersona] : [...PERSONA_IDS]
    setTypingPersonas(new Set(respondingPersonas))
    setStreamingMessages({})
    setReplyTo(null)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, projectId, replyToId: replyTo?.id, targetPersona, lang }),
        signal: abort.signal,
      })

      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({})) as { error?: string; used?: number; limit?: number }
        if (res.status === 402 && data.error === 'free_tier_exceeded') {
          setPaywallState({ open: true, used: data.used ?? 0, limit: data.limit ?? 3, context: 'limit' })
          setMessages((prev) => prev.filter((m) => m.id !== tempId))
          return
        }
        setError(data.error ?? t.chat.sendError)
        setMessages((prev) => prev.filter((m) => m.id !== tempId))
        return
      }

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let realUserMsgId = tempId

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const parts = buffer.split('\n\n')
        buffer = parts.pop() ?? ''

        for (const part of parts) {
          const line = part.split('\n').find((l) => l.startsWith('data: '))
          if (!line) continue
          const raw = line.slice(6).trim()
          if (!raw) continue

          let event: Record<string, unknown>
          try { event = JSON.parse(raw) } catch { continue }

          const type = event.type as string

          if (type === 'init') {
            realUserMsgId = event.userMessageId as string
            setMessages((prev) =>
              prev.map((m) => m.id === tempId ? { ...m, id: realUserMsgId } : m)
            )
            messageMap.current.set(realUserMsgId, { ...tempUserMsg, id: realUserMsgId })
            if (event.isNewProject && event.projectId !== projectId) {
              router.replace(`/chat/${event.projectId as string}`)
            }
          }

          if (type === 'persona_start') {
            const pid = event.personaId as PersonaId
            setTypingPersonas((prev) => new Set(prev).add(pid))
            setStreamingMessages((prev) => ({ ...prev, [pid]: '' }))
          }

          if (type === 'delta') {
            const pid = event.personaId as PersonaId
            const delta = event.delta as string
            setStreamingMessages((prev) => ({
              ...prev,
              [pid]: (prev[pid] ?? '') + delta,
            }))
            setTypingPersonas((prev) => {
              const next = new Set(prev)
              next.delete(pid)
              return next
            })
          }

          if (type === 'persona_done') {
            const pid = event.personaId as PersonaId
            const msgId = event.messageId as string
            const content = event.content as string
            const finalMsg: Message = {
              id: msgId,
              role: pid,
              content,
              reply_to: replyTo?.id ?? null,
              created_at: new Date().toISOString(),
            }
            messageMap.current.set(msgId, finalMsg)
            setMessages((prev) => [...prev, finalMsg])
            setStreamingMessages((prev) => {
              const next = { ...prev }
              delete next[pid]
              return next
            })
            setTypingPersonas((prev) => {
              const next = new Set(prev)
              next.delete(pid)
              return next
            })
          }

          if (type === 'action_plan_ready') {
            setActionPlan(event.plans as ActionPlanData)
          }

          if (type === 'timeline_ready') {
            setTimeline(event.timeline as TimelineHeaderData)
          }

          if (type === 'persona_error') {
            const pid = event.personaId as PersonaId
            setStreamingMessages((prev) => {
              const next = { ...prev }
              delete next[pid]
              return next
            })
            setTypingPersonas((prev) => {
              const next = new Set(prev)
              next.delete(pid)
              return next
            })
          }
        }
      }
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setError(t.chat.networkError)
        setMessages((prev) => prev.filter((m) => m.id !== tempId))
      }
    } finally {
      setTypingPersonas(new Set())
      setStreamingMessages({})
      setIsSending(false)
    }
  }, [isSending, projectId, replyTo, router, lang, t.chat.networkError, t.chat.sendError])

  // Rebuild ActionPlanData from loaded messages as a fallback (survives page reload).
  // The full persona message content stored in DB still contains the ---ACTION--- separator,
  // so we can reconstruct the same shape that the SSE stream emits during a live session.
  const effectiveActionPlan = useMemo<ActionPlanData | null>(() => {
    if (actionPlan) return actionPlan
    const latestUserMsg = [...messages].reverse().find((m) => m.role === 'user')
    if (!latestUserMsg) return null
    const SEP = '---ACTION---'
    const plans: Record<PersonaId, string> = { christal: '', jason: '', marshall: '' }
    for (const m of messages) {
      if (m.role === 'christal' || m.role === 'jason' || m.role === 'marshall') {
        const idx = m.content.indexOf(SEP)
        if (idx >= 0) {
          plans[m.role] = m.content.slice(idx + SEP.length).trim()
        }
      }
    }
    if (!plans.christal && !plans.jason && !plans.marshall) return null
    return { ...plans, roundId: latestUserMsg.id }
  }, [actionPlan, messages])

  // Reset to chat tab whenever a brand-new action plan arrives (new round in progress).
  useEffect(() => {
    if (actionPlan) setActiveTab('chat')
  }, [actionPlan])

  // Build display list: real messages + streaming partials + typing indicators
  const streamingItems: Message[] = (Object.entries(streamingMessages) as [PersonaId, string][]).map(
    ([pid, content]) => ({
      id: `__streaming_${pid}`,
      role: pid,
      content,
      reply_to: null,
      created_at: '',
    })
  )

  const typingItems: Message[] = Array.from(typingPersonas)
    .filter((p) => !(p in streamingMessages))
    .map((p) => ({ id: `__typing_${p}`, role: p, content: '', reply_to: null, created_at: '' }))

  const displayItems = [...messages, ...streamingItems, ...typingItems]

  return (
    <div className="flex flex-col h-screen bg-charcoal max-w-lg mx-auto">
      {/* Header */}
      <header className="flex items-center gap-3 px-4 pt-14 pb-3 border-b border-white/8">
        <Link
          href="/projects"
          className="w-9 h-9 rounded-full bg-white/8 flex items-center justify-center hover:bg-white/12 transition-colors"
        >
          <ChevronLeft size={18} className="text-white" />
        </Link>

        <div className="flex-1 min-w-0">
          <h1 className="text-sm font-bold text-white truncate">{projectTitle}</h1>
          <div className="flex items-center gap-1.5 mt-0.5">
            <Users size={10} className="text-white/30" />
            <span className="text-xs text-white/30">Christal · Jason · Marshall</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex -space-x-2">
            {PERSONA_IDS.map((p) => (
              <PersonaAvatar key={p} personaId={p} size={26} className="ring-2 ring-charcoal" />
            ))}
          </div>
          <ShareButton projectId={projectId} />
        </div>
      </header>

      {/* 90-day companion header — quest-bar always visible once timeline exists */}
      <TimelineHeader data={timeline} />

      {/* Tab bar — only when there is an action plan to show */}
      {effectiveActionPlan && (
        <div className="flex border-b border-white/8 px-4">
          <button
            type="button"
            onClick={() => setActiveTab('chat')}
            className={`relative py-3 px-4 text-sm font-semibold transition-colors ${
              activeTab === 'chat' ? 'text-white' : 'text-white/40 hover:text-white/70'
            }`}
          >
            {t.chat.tabChat}
            {activeTab === 'chat' && (
              <motion.div
                layoutId="chatTabIndicator"
                className="absolute left-0 right-0 bottom-0 h-0.5 bg-volt"
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              />
            )}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('tasks')}
            className={`relative py-3 px-4 text-sm font-semibold transition-colors ${
              activeTab === 'tasks' ? 'text-white' : 'text-white/40 hover:text-white/70'
            }`}
          >
            {t.chat.tabTasks}
            {activeTab === 'tasks' && (
              <motion.div
                layoutId="chatTabIndicator"
                className="absolute left-0 right-0 bottom-0 h-0.5 bg-volt"
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              />
            )}
          </button>
        </div>
      )}

      {/* Messages / Tasks */}
      {activeTab === 'chat' ? (
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {messages.length === 0 && typingPersonas.size === 0 && Object.keys(streamingMessages).length === 0 && (
            <div className="flex flex-col items-center justify-center h-full gap-3 text-center">
              <div className="flex -space-x-3">
                {PERSONA_IDS.map((p) => (
                  <PersonaAvatar key={p} personaId={p} size={44} className="ring-2 ring-charcoal" />
                ))}
              </div>
              <p className="text-sm text-white/40">{t.chat.waiting}</p>
            </div>
          )}

          <AnimatePresence mode="popLayout">
            {displayItems.map((msg) => {
              const isTyping = msg.id.startsWith('__typing_')
              const isStreaming = msg.id.startsWith('__streaming_')
              const replyToMsg = msg.reply_to ? messageMap.current.get(msg.reply_to) : null

              return (
                <ChatBubble
                  key={msg.id}
                  message={msg}
                  replyTo={replyToMsg}
                  onReply={!isTyping && !isStreaming ? setReplyTo : undefined}
                  isTyping={isTyping}
                />
              )
            })}
          </AnimatePresence>

          {/* Action plan card — appears after all three personas complete */}
          {actionPlan && (
            <ActionPlanCard data={actionPlan} />
          )}

          {/* Deep debate CTA — Pro feature, shown once there's an action plan */}
          {effectiveActionPlan && !isSending && (
            <button
              type="button"
              onClick={() => {
                if (!isPro) {
                  setPaywallState({ open: true, used: 0, limit: 3, context: 'debate' })
                  return
                }
                handleSend(t.debate.prefillPrompt)
              }}
              className="w-full flex items-center gap-3 p-4 rounded-card bg-gradient-to-br from-volt/10 to-volt/5 border border-volt/25 hover:border-volt/50 active:scale-[0.99] transition-all text-left"
            >
              <div className="w-10 h-10 rounded-full bg-volt/15 flex items-center justify-center flex-shrink-0">
                <Sparkles size={18} className="text-volt" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-white flex items-center gap-2">
                  {t.debate.btn}
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-sm bg-volt text-charcoal">
                    {t.debate.proBadge}
                  </span>
                </p>
                <p className="text-xs text-white/45 mt-0.5">{t.debate.hint}</p>
              </div>
            </button>
          )}

          {error && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center text-xs text-red-400 py-2"
            >
              {error}
              <button onClick={() => setError(null)} className="ml-2 underline">{t.chat.close}</button>
            </motion.div>
          )}

          <div ref={bottomRef} />
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto px-4 py-4">
          {effectiveActionPlan && (
            <TaskLanesPanel
              key={effectiveActionPlan.roundId}
              projectId={projectId}
              data={effectiveActionPlan}
              onReportBack={() => {
                setPrefillText(t.nextStep.reportPrefill)
                setActiveTab('chat')
              }}
            />
          )}
        </div>
      )}

      <MessageInput
        onSend={handleSend}
        replyTo={replyTo}
        onCancelReply={() => setReplyTo(null)}
        disabled={isSending}
        prefillText={prefillText}
        onPrefillConsumed={() => setPrefillText('')}
      />

      <PaywallModal
        isOpen={paywallState.open}
        onClose={() => setPaywallState((s) => ({ ...s, open: false }))}
        used={paywallState.used}
        limit={paywallState.limit}
        isLoggedIn={isLoggedIn}
        context={paywallState.context}
      />
    </div>
  )
}
