'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, Users } from 'lucide-react'
import Link from 'next/link'
import ChatBubble from '@/components/chat/ChatBubble'
import MessageInput from '@/components/chat/MessageInput'
import PersonaAvatar from '@/components/chat/PersonaAvatar'
import type { Message } from '@/components/chat/ChatBubble'
import type { PersonaId } from '@/lib/personas'

const PERSONA_IDS = ['christal', 'jason', 'marshall'] as const

// Typing indicator placeholder messages
const TYPING_PLACEHOLDERS: Record<string, Message> = {
  christal: { id: '__typing_christal', role: 'christal', content: '', reply_to: null, created_at: '' },
  jason: { id: '__typing_jason', role: 'jason', content: '', reply_to: null, created_at: '' },
  marshall: { id: '__typing_marshall', role: 'marshall', content: '', reply_to: null, created_at: '' },
}

export default function ChatPage() {
  const params = useParams()
  const router = useRouter()
  const projectId = params.projectId as string

  const [messages, setMessages] = useState<Message[]>([])
  const [projectTitle, setProjectTitle] = useState('项目讨论')
  const [replyTo, setReplyTo] = useState<Message | null>(null)
  const [typingPersonas, setTypingPersonas] = useState<Set<string>>(new Set())
  const [isSending, setIsSending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const bottomRef = useRef<HTMLDivElement>(null)
  const messageMap = useRef<Map<string, Message>>(new Map())

  // Load messages on mount
  useEffect(() => {
    if (!projectId) return
    fetch(`/api/projects/${projectId}/messages`)
      .then((r) => r.json())
      .then((data) => {
        const msgs: Message[] = data.messages ?? []
        setMessages(msgs)
        msgs.forEach((m) => messageMap.current.set(m.id, m))
        // Extract project title from first user message
        const firstUser = msgs.find((m) => m.role === 'user')
        if (firstUser) {
          setProjectTitle(firstUser.content.slice(0, 20) + (firstUser.content.length > 20 ? '...' : ''))
        }
      })
      .catch(() => setError('加载消息失败'))
  }, [projectId])

  // Auto-scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, typingPersonas])

  const handleSend = useCallback(async (text: string, targetPersona?: PersonaId) => {
    if (isSending) return
    setIsSending(true)
    setError(null)

    // Optimistically add user message
    const tempUserMsg: Message = {
      id: `__temp_${Date.now()}`,
      role: 'user',
      content: text,
      reply_to: replyTo?.id ?? null,
      created_at: new Date().toISOString(),
    }
    setMessages((prev) => [...prev, tempUserMsg])

    // Show typing indicators for responding personas
    const respondingPersonas = targetPersona ? [targetPersona] : PERSONA_IDS
    setTypingPersonas(new Set(respondingPersonas))
    setReplyTo(null)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          projectId,
          replyToId: replyTo?.id,
          targetPersona,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error ?? '发送失败')
        setMessages((prev) => prev.filter((m) => m.id !== tempUserMsg.id))
        return
      }

      // Replace temp user msg with real one + add AI replies
      const { userMessageId, replies } = data

      setMessages((prev) => {
        const withoutTemp = prev.filter((m) => m.id !== tempUserMsg.id)
        const realUserMsg: Message = { ...tempUserMsg, id: userMessageId }
        messageMap.current.set(userMessageId, realUserMsg)

        const aiMessages: Message[] = (replies ?? []).map((r: { personaId: string; messageId: string; content: string }) => {
          const m: Message = {
            id: r.messageId,
            role: r.personaId,
            content: r.content,
            reply_to: replyTo?.id ?? null,
            created_at: new Date().toISOString(),
          }
          messageMap.current.set(m.id, m)
          return m
        })

        return [...withoutTemp, realUserMsg, ...aiMessages]
      })
    } catch {
      setError('网络错误，请重试')
      setMessages((prev) => prev.filter((m) => m.id !== tempUserMsg.id))
    } finally {
      setTypingPersonas(new Set())
      setIsSending(false)
    }
  }, [isSending, projectId, replyTo])

  // Build display list: real messages + typing indicators
  const displayItems = [
    ...messages,
    ...Array.from(typingPersonas).map((p) => TYPING_PLACEHOLDERS[p]).filter(Boolean),
  ]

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

        {/* Persona avatars in header */}
        <div className="flex -space-x-2">
          {PERSONA_IDS.map((p) => (
            <PersonaAvatar key={p} personaId={p} size={26} className="ring-2 ring-charcoal" />
          ))}
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.length === 0 && typingPersonas.size === 0 && (
          <div className="flex flex-col items-center justify-center h-full gap-3 text-center">
            <div className="flex -space-x-3">
              {PERSONA_IDS.map((p) => (
                <PersonaAvatar key={p} personaId={p} size={44} className="ring-2 ring-charcoal" />
              ))}
            </div>
            <p className="text-sm text-white/40">合伙人们在等你分享想法...</p>
          </div>
        )}

        <AnimatePresence mode="popLayout">
          {displayItems.map((msg) => {
            const isTyping = msg.id.startsWith('__typing_')
            const replyToMsg = msg.reply_to ? messageMap.current.get(msg.reply_to) : null

            return (
              <ChatBubble
                key={msg.id}
                message={msg}
                replyTo={replyToMsg}
                onReply={!isTyping ? setReplyTo : undefined}
                isTyping={isTyping}
              />
            )
          })}
        </AnimatePresence>

        {/* Error */}
        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center text-xs text-red-400 py-2"
          >
            {error}
            <button onClick={() => setError(null)} className="ml-2 underline">
              关闭
            </button>
          </motion.div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <MessageInput
        onSend={handleSend}
        replyTo={replyTo}
        onCancelReply={() => setReplyTo(null)}
        disabled={isSending}
      />
    </div>
  )
}
