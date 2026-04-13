'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, X } from 'lucide-react'
import type { Message } from './ChatBubble'
import type { PersonaId } from '@/lib/personas'
import { useLanguage } from '@/contexts/LanguageContext'

interface MessageInputProps {
  onSend: (text: string, targetPersona?: PersonaId) => void
  replyTo?: Message | null
  onCancelReply?: () => void
  disabled?: boolean
  prefillText?: string
  onPrefillConsumed?: () => void
}

const PERSONA_COLORS: Record<string, string> = {
  christal: '#A78BFA',
  jason: '#34D399',
  marshall: '#F59E0B',
}
const PERSONA_NAMES: Record<string, string> = {
  christal: 'Christal',
  jason: 'Jason',
  marshall: 'Marshall',
}

export default function MessageInput({ onSend, replyTo, onCancelReply, disabled, prefillText, onPrefillConsumed }: MessageInputProps) {
  const [text, setText] = useState('')
  const [targetPersona, setTargetPersona] = useState<PersonaId | undefined>()
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const { t } = useLanguage()

  // Prefill from external trigger (e.g. NextStepCard "report back")
  useEffect(() => {
    if (prefillText) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setText(prefillText)
      onPrefillConsumed?.()
      textareaRef.current?.focus()
    }
  }, [prefillText, onPrefillConsumed])

  const handleSend = useCallback(() => {
    if (!text.trim() || disabled) return
    onSend(text.trim(), targetPersona)
    setText('')
    setTargetPersona(undefined)
    textareaRef.current?.focus()
  }, [text, disabled, onSend, targetPersona])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value
    setText(val)

    // Auto-detect @mention
    const atMatch = val.match(/@(christal|jason|marshall)$/i)
    if (atMatch) {
      const p = atMatch[1].toLowerCase() as PersonaId
      setTargetPersona(p)
      setText(val.replace(/@(christal|jason|marshall)$/i, '').trimEnd() + ' ')
    }
  }

  return (
    <div className="border-t border-white/8 bg-charcoal">
      {/* Reply preview */}
      <AnimatePresence>
        {replyTo && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="flex items-center justify-between px-4 py-2 border-b border-white/5">
              <div className="flex items-center gap-2 min-w-0">
                <div
                  className="w-0.5 h-8 rounded-full flex-shrink-0"
                  style={{ backgroundColor: PERSONA_COLORS[replyTo.role] ?? '#ffffff40' }}
                />
                <div className="min-w-0">
                  <p className="text-xs font-medium" style={{ color: PERSONA_COLORS[replyTo.role] }}>
                    {PERSONA_NAMES[replyTo.role] ?? t.common.you}
                  </p>
                  <p className="text-xs text-white/40 truncate">{replyTo.content.slice(0, 60)}</p>
                </div>
              </div>
              <button
                onClick={onCancelReply}
                className="text-white/30 hover:text-white/70 transition-colors flex-shrink-0 ml-2"
              >
                <X size={16} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* @ 指定角色 pill */}
      <AnimatePresence>
        {targetPersona && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            className="flex items-center gap-2 px-4 pt-2"
          >
            <span className="text-xs text-white/40">{t.chat.replyOnly}</span>
            <span
              className="text-xs font-semibold px-2 py-0.5 rounded-full"
              style={{ backgroundColor: `${PERSONA_COLORS[targetPersona]}20`, color: PERSONA_COLORS[targetPersona] }}
            >
              @ {PERSONA_NAMES[targetPersona]}
            </span>
            <button
              onClick={() => setTargetPersona(undefined)}
              className="text-white/30 hover:text-white/60"
            >
              <X size={12} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* @ 快捷选择 */}
      {!targetPersona && (
        <div className="flex items-center gap-1.5 px-4 pt-2.5">
          <span className="text-xs text-white/25">@</span>
          {(['christal', 'jason', 'marshall'] as PersonaId[]).map((p) => (
            <button
              key={p}
              onClick={() => setTargetPersona(p)}
              className="text-xs px-2 py-0.5 rounded-full border border-white/10 text-white/40 hover:text-white/80 hover:border-white/30 transition-colors"
            >
              {PERSONA_NAMES[p]}
            </button>
          ))}
        </div>
      )}

      {/* Input row */}
      <div className="flex items-end gap-2 px-4 py-3">
        <textarea
          ref={textareaRef}
          value={text}
          onChange={handleTextChange}
          onKeyDown={handleKeyDown}
          placeholder={t.input.placeholder}
          rows={1}
          disabled={disabled}
          className="flex-1 bg-white/8 rounded-2xl px-4 py-2.5 text-sm text-white placeholder-white/30 resize-none focus:outline-none focus:bg-white/10 transition-colors leading-relaxed disabled:opacity-50"
          style={{ maxHeight: 120 }}
          onInput={(e) => {
            const el = e.currentTarget
            el.style.height = 'auto'
            el.style.height = Math.min(el.scrollHeight, 120) + 'px'
          }}
        />
        <button
          onClick={handleSend}
          disabled={!text.trim() || disabled}
          className="flex-shrink-0 w-10 h-10 rounded-full bg-volt flex items-center justify-center transition-all active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <Send size={16} className="text-charcoal" />
        </button>
      </div>
    </div>
  )
}
