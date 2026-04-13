'use client'

import { useState } from 'react'
import { Share2, Check } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'

interface ShareButtonProps {
  projectId: string
}

export default function ShareButton({ projectId }: ShareButtonProps) {
  const [copying, setCopying] = useState(false)
  const [copied, setCopied] = useState(false)
  const { t } = useLanguage()

  async function handleShare() {
    if (copying) return
    setCopying(true)

    try {
      const res = await fetch('/api/share', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId }),
      })

      const data = await res.json() as { shareUrl?: string; error?: string }

      if (!res.ok || !data.shareUrl) {
        throw new Error(data.error ?? 'Failed to create share link')
      }

      await navigator.clipboard.writeText(data.shareUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      // Silent fail — clipboard API may not be available
    } finally {
      setCopying(false)
    }
  }

  return (
    <div className="relative">
      <button
        onClick={handleShare}
        disabled={copying}
        aria-label={t.share.ariaLabel}
        className="w-9 h-9 rounded-full bg-white/8 flex items-center justify-center text-white/50 hover:bg-white/12 hover:text-white/80 active:scale-95 transition-all disabled:opacity-40"
      >
        {copied ? (
          <Check size={15} className="text-volt" />
        ) : (
          <Share2 size={15} />
        )}
      </button>

      {copied && (
        <span className="absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap text-xs text-volt bg-charcoal border border-volt/20 rounded-md px-2 py-0.5 pointer-events-none">
          {t.share.copied}
        </span>
      )}
    </div>
  )
}
