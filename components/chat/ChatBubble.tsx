'use client'

import { motion } from 'framer-motion'
import { CornerUpLeft } from 'lucide-react'
import PersonaAvatar from './PersonaAvatar'
import { PERSONAS } from '@/lib/personas'
import type { PersonaId } from '@/lib/personas'
import { useLanguage } from '@/contexts/LanguageContext'

export interface Message {
  id: string
  role: string
  content: string
  reply_to: string | null
  created_at: string
}

interface ChatBubbleProps {
  message: Message
  replyTo?: Message | null
  onReply?: (msg: Message) => void
  isTyping?: boolean
}

const PERSONA_NAMES: Record<string, string> = {
  christal: 'Christal',
  jason: 'Jason',
  marshall: 'Marshall',
}

const PERSONA_COLORS: Record<string, string> = {
  christal: '#A78BFA',
  jason: '#34D399',
  marshall: '#F59E0B',
  user: '#CEFA05',
}

export default function ChatBubble({ message, replyTo, onReply, isTyping }: ChatBubbleProps) {
  const { t } = useLanguage()
  const isUser = message.role === 'user'
  const personaId = isUser ? 'user' : message.role as PersonaId
  const name = isUser ? t.common.you : (PERSONA_NAMES[message.role] ?? message.role)
  const color = PERSONA_COLORS[message.role] ?? '#ffffff'
  const persona = !isUser ? PERSONAS[personaId as PersonaId] : null

  // Strip ---ACTION--- protocol separator so users never see it in chat
  const displayContent = message.content.includes('---ACTION---')
    ? message.content.slice(0, message.content.indexOf('---ACTION---')).trimEnd()
    : message.content

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className={`flex gap-2.5 group ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
    >
      {/* Avatar */}
      <div className="flex-shrink-0 mt-1">
        <PersonaAvatar personaId={personaId} size={36} />
      </div>

      <div className={`flex flex-col gap-1 max-w-[78%] ${isUser ? 'items-end' : 'items-start'}`}>
        {/* Name + time */}
        {!isUser && (
          <div className="flex items-center gap-2 px-1">
            <span className="text-xs font-semibold" style={{ color }}>
              {name}
            </span>
            {persona && (
              <span className="text-xs text-white/30">{t.personaTagline[persona.id]}</span>
            )}
          </div>
        )}

        {/* Reply preview */}
        {replyTo && (
          <div
            className={`px-3 py-1.5 rounded-lg border-l-2 text-xs text-white/50 bg-white/5 ${
              isUser ? 'border-r-2 border-l-0' : ''
            }`}
            style={{ borderColor: PERSONA_COLORS[replyTo.role] ?? '#ffffff40' }}
          >
            <span className="font-medium" style={{ color: PERSONA_COLORS[replyTo.role] }}>
              {replyTo.role === 'user' ? t.common.you : (PERSONA_NAMES[replyTo.role] ?? replyTo.role)}
            </span>
            <span className="ml-1 line-clamp-1">
              {replyTo.content.slice(0, 60)}{replyTo.content.length > 60 ? '...' : ''}
            </span>
          </div>
        )}

        {/* Bubble */}
        <div
          className={`relative px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${
            isUser
              ? 'bg-volt text-charcoal rounded-tr-sm font-medium'
              : 'bg-charcoal-light text-white/90 rounded-tl-sm border border-white/8'
          }`}
        >
          {isTyping ? (
            <div className="flex gap-1 items-center h-5 px-1">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: color, opacity: 0.6 }}
                  animate={{ scale: [0.6, 1, 0.6], opacity: [0.4, 1, 0.4] }}
                  transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.18 }}
                />
              ))}
            </div>
          ) : (
            <p className="whitespace-pre-wrap break-words">
              {displayContent}
              {message.id.startsWith('__streaming_') && (
                <motion.span
                  className="inline-block w-0.5 h-[1em] ml-0.5 align-text-bottom rounded-sm"
                  style={{ backgroundColor: color }}
                  animate={{ opacity: [1, 0, 1] }}
                  transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
                />
              )}
            </p>
          )}
        </div>

        {/* Reply button — show on hover */}
        {!isTyping && onReply && (
          <button
            onClick={() => onReply(message)}
            className="flex items-center gap-1 px-2 py-0.5 text-xs text-white/30 hover:text-white/70 transition-colors opacity-0 group-hover:opacity-100"
          >
            <CornerUpLeft size={11} />
            {t.chat.replyBtn}
          </button>
        )}
      </div>
    </motion.div>
  )
}
