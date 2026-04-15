'use client'

import { useState } from 'react'
import { Link2, Image as ImageIcon, FileText, Check, Send } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'

interface ShareActionsBarProps {
  shareUrl: string
  ogImageUrl: string
  twitterText: string
  shareId?: string
}

// Floating action bar on the public share page.
// Gives visitors on their OWN artifacts (and fans of a shared idea) one-click
// access to: copy link, download image card, download PDF, share to Twitter.
export default function ShareActionsBar({ shareUrl, ogImageUrl, twitterText, shareId }: ShareActionsBarProps) {
  const { t } = useLanguage()
  const [copied, setCopied] = useState(false)

  // Fire-and-forget funnel tracking. No-op if no shareId was supplied.
  function track(action: 'copy_link' | 'download_card' | 'download_pdf' | 'twitter') {
    if (!shareId) return
    fetch('/api/share/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ shareId, action }),
      keepalive: true,
    }).catch(() => { /* analytics is best-effort */ })
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      track('copy_link')
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* clipboard unavailable */
    }
  }

  function downloadCard() {
    // Trigger browser download of the OG image. The API route sets
    // Content-Disposition: attachment when ?download=1 is present.
    track('download_card')
    window.location.href = `${ogImageUrl}?download=1`
  }

  function downloadPdf() {
    // Leverage the browser's built-in "Save as PDF" — print CSS is applied
    // by app/share/[shareId]/page.tsx.
    track('download_pdf')
    window.print()
  }

  function shareTwitter() {
    track('twitter')
    const intent = `https://twitter.com/intent/tweet?text=${encodeURIComponent(twitterText + '\n\n')}&url=${encodeURIComponent(shareUrl)}`
    window.open(intent, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="sticky bottom-4 z-20 mt-10 print:hidden">
      <div className="mx-auto max-w-xl px-2">
        <div className="flex items-center justify-between gap-1 rounded-pill bg-[#1a1b1c] border border-white/15 shadow-2xl p-1.5">
          <button
            onClick={copyLink}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-pill text-xs font-semibold text-white/80 hover:bg-white/8 transition-colors"
          >
            {copied ? (
              <>
                <Check size={14} className="text-volt" />
                <span className="text-volt">{t.share.copied}</span>
              </>
            ) : (
              <>
                <Link2 size={14} />
                {t.share.copyLink}
              </>
            )}
          </button>

          <div className="w-px h-5 bg-white/10" />

          <button
            onClick={downloadCard}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-pill text-xs font-semibold text-white/80 hover:bg-white/8 transition-colors"
          >
            <ImageIcon size={14} />
            {t.share.downloadCard}
          </button>

          <div className="w-px h-5 bg-white/10" />

          <button
            onClick={downloadPdf}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-pill text-xs font-semibold text-white/80 hover:bg-white/8 transition-colors"
          >
            <FileText size={14} />
            {t.share.downloadPdf}
          </button>

          <div className="w-px h-5 bg-white/10" />

          <button
            onClick={shareTwitter}
            aria-label={t.share.shareTwitter}
            className="flex items-center justify-center w-9 h-9 rounded-full text-white/80 hover:bg-white/8 transition-colors"
          >
            <Send size={14} />
          </button>
        </div>
      </div>
    </div>
  )
}
