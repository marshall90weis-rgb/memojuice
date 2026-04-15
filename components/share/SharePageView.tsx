import Link from 'next/link'
import { Zap, ArrowRight } from 'lucide-react'
import type { ArtifactData } from '@/lib/artifact'
import type { TextMap } from '@/lib/i18n'
import OnePager from './OnePager'
import ShareActionsBar from './ShareActionsBar'

interface SharePageViewProps {
  artifact: ArtifactData
  t: TextMap
  shareUrl: string
  ogImageUrl: string
  /** Internal uuid — passed to the funnel-tracking endpoint (slug isn't used as key). */
  shareId: string
  /** Pro custom watermark — overrides the default if set */
  customWatermark?: string | null
}

// Shared page layout used by both:
//   · /share/[shareId]  (uuid route — back-compat)
//   · /i/[slug]         (pretty short link)
//
// Keeping this in one place means the two routes can't drift in copy or layout.
export default function SharePageView({
  artifact,
  t,
  shareUrl,
  ogImageUrl,
  shareId,
  customWatermark,
}: SharePageViewProps) {
  return (
    <div className="min-h-screen bg-charcoal text-white share-root">
      {/* Print-only stylesheet — drives "Save as PDF" output */}
      <style>{`
        @media print {
          .share-root { background: #ffffff !important; color: #111 !important; }
          .share-root * { color: #111 !important; }
          .share-root .text-volt { color: #b5d800 !important; }
          .share-root .bg-volt\\/8, .share-root .bg-volt\\/10 { background: #fafbe6 !important; }
          .share-root .border-volt\\/30, .share-root .border-volt, .share-root .border-l-volt { border-color: #b5d800 !important; }
          .share-root .bg-charcoal { background: #ffffff !important; }
          .share-root .border-white\\/10, .share-root .border-white\\/15 { border-color: #e5e5e5 !important; }
          .share-root .text-white\\/35, .share-root .text-white\\/40, .share-root .text-white\\/45 { color: #888 !important; }
          .share-root .print\\:hidden { display: none !important; }
          body { background: #ffffff !important; }
        }
      `}</style>

      {/* Top CTA ribbon (hidden on print) */}
      <div className="bg-volt/10 border-b border-volt/20 px-5 py-3 print:hidden">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap size={14} className="text-volt" fill="currentColor" />
            <span className="text-sm text-white/70">{t.share.ctaQuestion}</span>
          </div>
          <Link
            href="/"
            className="flex items-center gap-1 text-sm font-bold text-volt hover:text-volt/80 transition-colors"
          >
            {t.share.tryFree}
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>

      <main className="px-5 py-10 pb-24">
        <OnePager artifact={artifact} t={t} customWatermark={customWatermark} />

        {/* Bottom conversion CTA (hidden on print — the watermark in OnePager carries attribution) */}
        <div className="max-w-2xl mx-auto mt-10 rounded-card bg-volt/10 border border-volt/25 p-6 text-center print:hidden">
          <p className="text-base font-extrabold text-white mb-1">{t.share.analyzeYours}</p>
          <p className="text-xs text-white/50 mb-4">{t.share.freeStart}</p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-pill bg-volt text-charcoal font-bold text-sm hover:bg-volt/90 transition-colors"
          >
            <Zap size={14} fill="currentColor" />
            {t.share.tryFree}
          </Link>
        </div>
      </main>

      {/* Floating action bar */}
      <ShareActionsBar
        shareUrl={shareUrl}
        ogImageUrl={ogImageUrl}
        twitterText={t.share.shareTwitterText}
        shareId={shareId}
      />
    </div>
  )
}
