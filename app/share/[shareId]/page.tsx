import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { cookies, headers } from 'next/headers'
import Link from 'next/link'
import { getSharedAnalysis } from '@/lib/supabase-auth'
import { extractArtifact } from '@/lib/artifact'
import { Zap, ArrowRight } from 'lucide-react'
import { TEXT, type Lang } from '@/lib/i18n'
import OnePager from '@/components/share/OnePager'
import ShareActionsBar from '@/components/share/ShareActionsBar'

interface Props {
  params: Promise<{ shareId: string }>
}

// --- OG metadata — rich link previews + social card ------------------------
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { shareId } = await params
  const shared = await getSharedAnalysis(shareId)

  if (!shared) {
    return {
      title: 'MemoJuice — Your AI Startup Council',
      description: 'Three AI partners analyze your startup idea.',
    }
  }

  const projectTitle = (shared.project as { title?: string } | null)?.title
  const artifact = extractArtifact(shared.messages, projectTitle)
  const title = `${artifact.title} · MemoJuice`
  const description = artifact.pullQuote || `Analyzed by Christal, Jason & Marshall — your AI startup council.`
  const ogImageUrl = `/api/og/${shareId}`

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'article',
      images: [{ url: ogImageUrl, width: 1200, height: 630 }],
      siteName: 'MemoJuice',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImageUrl],
    },
  }
}

export default async function SharePage({ params }: Props) {
  const { shareId } = await params
  const shared = await getSharedAnalysis(shareId)

  if (!shared) notFound()

  const cookieStore = await cookies()
  const lang = (cookieStore.get('mj_lang')?.value ?? 'zh') as Lang
  const t = TEXT[lang]

  const projectTitle = (shared.project as { title?: string } | null)?.title
  const artifact = extractArtifact(shared.messages, projectTitle)

  // Build absolute URLs for share actions (clipboard, Twitter intent, og download)
  const headerList = await headers()
  const host = headerList.get('x-forwarded-host') ?? headerList.get('host') ?? 'memojuice.app'
  const proto = headerList.get('x-forwarded-proto') ?? 'https'
  const shareUrl = `${proto}://${host}/share/${shareId}`
  const ogImageUrl = `${proto}://${host}/api/og/${shareId}`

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
        <OnePager artifact={artifact} t={t} />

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
      />
    </div>
  )
}
