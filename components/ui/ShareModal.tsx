'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Link2, Image as ImageIcon, FileText, Check, Send, Loader2 } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'

interface ShareModalProps {
  isOpen: boolean
  onClose: () => void
  projectId: string
}

// In-app share modal shown from the chat page ShareButton.
//
// Flow:
//   1. On open — POST /api/share with projectId → get a shareId + shareUrl (lazy-created, cached)
//   2. Renders 4 actions: copy link, download card (PNG), download PDF (print), share to Twitter
//
// The heavy visual artifact lives on the public /share/[shareId] page; this modal
// is just a fast launchpad for the 4 share actions.
export default function ShareModal({ isOpen, onClose, projectId }: ShareModalProps) {
  const { t } = useLanguage()
  const [state, setState] = useState<{
    status: 'idle' | 'loading' | 'ready' | 'error'
    shareUrl?: string
    shareId?: string
    error?: string
  }>({ status: 'idle' })
  const [copied, setCopied] = useState(false)

  const createShare = useCallback(async () => {
    setState({ status: 'loading' })
    try {
      const res = await fetch('/api/share', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId }),
      })
      const data = (await res.json()) as {
        shareId?: string
        slug?: string
        slugUrl?: string
        shareUrl?: string
        error?: string
      }
      if (!res.ok || !data.shareId) throw new Error(data.error ?? 'Failed')
      // Prefer the pretty slug URL for sharing; fall back to uuid for back-compat.
      const publicUrl = data.slugUrl ?? data.shareUrl ?? ''
      setState({ status: 'ready', shareUrl: publicUrl, shareId: data.shareId })
    } catch (err) {
      setState({ status: 'error', error: err instanceof Error ? err.message : 'Failed' })
    }
  }, [projectId])

  // Fire-and-forget funnel event — don't await or block the UI on this.
  const track = useCallback((action: 'copy_link' | 'download_card' | 'download_pdf' | 'twitter') => {
    if (!state.shareId) return
    fetch('/api/share/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ shareId: state.shareId, action }),
      keepalive: true,
    }).catch(() => { /* analytics is best-effort */ })
  }, [state.shareId])

  useEffect(() => {
    if (isOpen && state.status === 'idle') {
      createShare()
    }
  }, [isOpen, state.status, createShare])

  // Reset copied flag whenever modal re-opens
  useEffect(() => {
    if (!isOpen) setCopied(false)
  }, [isOpen])

  async function handleCopy() {
    if (!state.shareUrl) return
    try {
      await navigator.clipboard.writeText(state.shareUrl)
      setCopied(true)
      track('copy_link')
      setTimeout(() => setCopied(false), 2000)
    } catch { /* clipboard unavailable */ }
  }

  function handleDownloadCard() {
    if (!state.shareId) return
    track('download_card')
    window.open(`/api/og/${state.shareId}?download=1`, '_blank')
  }

  function handleDownloadPdf() {
    if (!state.shareUrl) return
    track('download_pdf')
    // Open pretty share page in new tab — the user triggers Cmd+P there, and
    // the share page has print-only CSS to render a clean one-pager PDF.
    const w = window.open(`${state.shareUrl}?print=1`, '_blank')
    // Auto-invoke print once the tab is ready (best-effort — blocked by some browsers)
    if (w) {
      w.addEventListener('load', () => {
        setTimeout(() => w.print(), 400)
      })
    }
  }

  function handleTwitter() {
    if (!state.shareUrl) return
    track('twitter')
    const intent = `https://twitter.com/intent/tweet?text=${encodeURIComponent(t.share.shareTwitterText + '\n\n')}&url=${encodeURIComponent(state.shareUrl)}`
    window.open(intent, '_blank', 'noopener,noreferrer')
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center px-4 pb-4 sm:pb-0"
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-sm rounded-card bg-[#1a1b1c] border border-white/10 p-5 shadow-2xl overflow-hidden"
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-7 h-7 rounded-full bg-white/8 flex items-center justify-center text-white/40 hover:text-white/70 hover:bg-white/12 transition-colors"
            >
              <X size={14} />
            </button>

            <h2 className="text-base font-extrabold text-white mb-1">{t.share.modalTitle}</h2>
            <p className="text-xs text-white/50 mb-5">{t.share.modalSubtitle}</p>

            {/* OG image preview */}
            {state.status === 'ready' && state.shareId && (
              <div className="mb-4 rounded-xl overflow-hidden border border-white/10 aspect-[1200/630] bg-charcoal">
                {/* Using a plain img tag is intentional — /api/og is dynamic and we want
                    to bypass next/image's static optimization pipeline. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/api/og/${state.shareId}`}
                  alt="Social card preview"
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            {state.status === 'loading' && (
              <div className="mb-4 rounded-xl border border-white/10 aspect-[1200/630] bg-charcoal flex items-center justify-center">
                <Loader2 size={20} className="text-volt animate-spin" />
              </div>
            )}

            {state.status === 'error' && (
              <p className="text-sm text-red-400 mb-4">{state.error}</p>
            )}

            {/* 4-action grid */}
            <div className="grid grid-cols-2 gap-2">
              <ActionButton
                onClick={handleCopy}
                disabled={state.status !== 'ready'}
                icon={copied ? <Check size={16} className="text-volt" /> : <Link2 size={16} />}
                title={copied ? t.share.copied : t.share.copyLink}
                hint={copied ? '' : t.share.copyLink}
                highlight={copied}
              />
              <ActionButton
                onClick={handleDownloadCard}
                disabled={state.status !== 'ready'}
                icon={<ImageIcon size={16} />}
                title={t.share.downloadCard}
                hint={t.share.downloadCardHint}
              />
              <ActionButton
                onClick={handleDownloadPdf}
                disabled={state.status !== 'ready'}
                icon={<FileText size={16} />}
                title={t.share.downloadPdf}
                hint={t.share.downloadPdfHint}
              />
              <ActionButton
                onClick={handleTwitter}
                disabled={state.status !== 'ready'}
                icon={<Send size={16} />}
                title={t.share.shareTwitter}
                hint="X / Twitter"
              />
            </div>

            {/* Watermark hint */}
            <p className="text-[10px] text-white/30 text-center mt-4">{t.share.watermark}</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function ActionButton({
  onClick,
  disabled,
  icon,
  title,
  hint,
  highlight,
}: {
  onClick: () => void
  disabled?: boolean
  icon: React.ReactNode
  title: string
  hint?: string
  highlight?: boolean
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`group flex flex-col items-start gap-1 p-3 rounded-xl border transition-all active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed
        ${highlight
          ? 'bg-volt/10 border-volt/40 text-volt'
          : 'bg-white/5 border-white/10 text-white/85 hover:bg-white/10 hover:border-white/20'}`}
    >
      <div className="flex items-center gap-2">
        <span className={highlight ? 'text-volt' : 'text-white/70 group-hover:text-volt'}>{icon}</span>
        <span className="text-sm font-semibold">{title}</span>
      </div>
      {hint && <span className="text-[10px] text-white/35 leading-tight">{hint}</span>}
    </button>
  )
}
