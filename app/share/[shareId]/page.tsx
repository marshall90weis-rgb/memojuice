import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { cookies, headers } from 'next/headers'
import { getSharedAnalysis } from '@/lib/supabase-auth'
import { extractArtifact } from '@/lib/artifact'
import { TEXT, type Lang } from '@/lib/i18n'
import SharePageView from '@/components/share/SharePageView'

interface Props {
  params: Promise<{ shareId: string }>
}

export function generateStaticParams() {
  return []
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

  // Prefer the pretty slug URL for sharing when we have one; fall back to uuid.
  const headerList = await headers()
  const host = headerList.get('x-forwarded-host') ?? headerList.get('host') ?? 'memojuice.app'
  const proto = headerList.get('x-forwarded-proto') ?? 'https'
  const slug = (shared as { slug?: string | null }).slug ?? null
  const shareUrl = slug ? `${proto}://${host}/i/${slug}` : `${proto}://${host}/share/${shareId}`
  const ogImageUrl = `${proto}://${host}/api/og/${shareId}`

  return (
    <SharePageView
      artifact={artifact}
      t={t}
      shareUrl={shareUrl}
      ogImageUrl={ogImageUrl}
      shareId={shareId}
      customWatermark={shared.customWatermark ?? null}
    />
  )
}
