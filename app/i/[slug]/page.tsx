import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { cookies, headers } from 'next/headers'
import { getSharedAnalysisBySlug } from '@/lib/supabase-auth'
import { extractArtifact } from '@/lib/artifact'
import { TEXT, type Lang } from '@/lib/i18n'
import SharePageView from '@/components/share/SharePageView'

interface Props {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return []
}

// Short-link alias for /share/[shareId]. The uuid route still works for
// back-compat with links already in the wild. New shares generate a 7-char
// slug and we always hand that URL out in the UI.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const shared = await getSharedAnalysisBySlug(slug)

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
  // OG image stays keyed by the uuid shareId internally
  const ogImageUrl = `/api/og/${shared.shareId}`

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

export default async function SlugSharePage({ params }: Props) {
  const { slug } = await params
  const shared = await getSharedAnalysisBySlug(slug)

  if (!shared) notFound()

  const cookieStore = await cookies()
  const lang = (cookieStore.get('mj_lang')?.value ?? 'zh') as Lang
  const t = TEXT[lang]

  const projectTitle = (shared.project as { title?: string } | null)?.title
  const artifact = extractArtifact(shared.messages, projectTitle)

  const headerList = await headers()
  const host = headerList.get('x-forwarded-host') ?? headerList.get('host') ?? 'memojuice.app'
  const proto = headerList.get('x-forwarded-proto') ?? 'https'
  const shareUrl = `${proto}://${host}/i/${slug}`
  const ogImageUrl = `${proto}://${host}/api/og/${shared.shareId}`

  return (
    <SharePageView
      artifact={artifact}
      t={t}
      shareUrl={shareUrl}
      ogImageUrl={ogImageUrl}
      shareId={shared.shareId}
      customWatermark={shared.customWatermark ?? null}
    />
  )
}
