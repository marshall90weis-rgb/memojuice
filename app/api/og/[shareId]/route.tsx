import { ImageResponse } from 'next/og'
import { NextRequest } from 'next/server'
import { getSharedAnalysis } from '@/lib/supabase-auth'
import { extractArtifact } from '@/lib/artifact'

// Dynamic 1200x630 OG image for a shared analysis.
// - Used as the og:image for <share>/[shareId] pages (rich link previews)
// - Also doubles as the downloadable social card — pass ?download=1 to get
//   Content-Disposition: attachment.
//
// Runtime: nodejs — we need the Supabase server client which relies on node APIs.

export const runtime = 'nodejs'

// Palette — matches DESIGN.md tokens
const CHARCOAL = '#1a1b1c'
const VOLT = '#CEFA05'
const PERSONA = {
  christal: '#A78BFA',
  jason: '#34D399',
  marshall: '#F59E0B',
} as const

function truncate(s: string, max: number): string {
  const t = (s ?? '').replace(/\s+/g, ' ').trim()
  if (t.length <= max) return t
  return t.slice(0, max - 1) + '…'
}

export async function GET(req: NextRequest, context: { params: Promise<{ shareId: string }> }) {
  const { shareId } = await context.params
  const url = new URL(req.url)
  const isDownload = url.searchParams.get('download') === '1'

  const shared = await getSharedAnalysis(shareId)

  // Fall back to a branded placeholder if the share is missing/invalid
  // (don't 404 — some crawlers prefetch and we want a nice preview anyway)
  const projectTitle = (shared?.project as { title?: string } | null | undefined)?.title
  const artifact = shared ? extractArtifact(shared.messages, projectTitle) : null

  const title = artifact?.title || 'Your AI Startup Council'
  const pullQuote = artifact?.pullQuote || 'Three AI partners analyze your idea from first principles, market, and execution.'

  const img = new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          background: CHARCOAL,
          padding: '64px 72px',
          position: 'relative',
          fontFamily: 'system-ui, -apple-system, "Segoe UI", "PingFang SC", sans-serif',
        }}
      >
        {/* Volt glow top-right */}
        <div
          style={{
            position: 'absolute',
            top: -180,
            right: -180,
            width: 520,
            height: 520,
            borderRadius: 9999,
            background: 'radial-gradient(closest-side, rgba(206,250,5,0.22), rgba(206,250,5,0))',
            display: 'flex',
          }}
        />

        {/* Header: logo + tagline */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 14,
              background: VOLT,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 30,
              fontWeight: 900,
              color: CHARCOAL,
            }}
          >
            ⚡
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontSize: 28, fontWeight: 900, color: '#fff', letterSpacing: -0.5 }}>
              Memo<span style={{ color: VOLT }}>Juice</span>
            </div>
            <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.45)', marginTop: 2, letterSpacing: 2, textTransform: 'uppercase' }}>
              Your AI Startup Council
            </div>
          </div>
        </div>

        {/* Idea title */}
        <div
          style={{
            fontSize: 44,
            fontWeight: 800,
            color: '#fff',
            lineHeight: 1.15,
            marginTop: 40,
            letterSpacing: -1,
            display: 'flex',
          }}
        >
          {truncate(title, 90)}
        </div>

        {/* Pull quote card */}
        <div
          style={{
            marginTop: 28,
            padding: '28px 30px',
            borderRadius: 20,
            background: 'rgba(255,255,255,0.05)',
            borderLeft: `6px solid ${VOLT}`,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div style={{ fontSize: 26, color: 'rgba(255,255,255,0.9)', lineHeight: 1.45, display: 'flex' }}>
            “{truncate(pullQuote, 180)}”
          </div>
        </div>

        {/* Footer: persona pills + watermark */}
        <div
          style={{
            marginTop: 'auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 24,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            {(['christal', 'jason', 'marshall'] as const).map((p) => (
              <div
                key={p}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '10px 18px 10px 10px',
                  borderRadius: 9999,
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.1)',
                }}
              >
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 9999,
                    background: PERSONA[p],
                    color: CHARCOAL,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 18,
                    fontWeight: 900,
                  }}
                >
                  {p[0].toUpperCase()}
                </div>
                <div style={{ fontSize: 18, fontWeight: 700, color: '#fff', display: 'flex' }}>
                  {p[0].toUpperCase() + p.slice(1)}
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
            <div style={{ fontSize: 16, color: VOLT, fontWeight: 800, display: 'flex' }}>memojuice.app</div>
            <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.35)', marginTop: 4, display: 'flex' }}>
              Analyzed by Christal · Jason · Marshall
            </div>
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    },
  )

  if (isDownload) {
    const slug = artifact ? artifact.title.replace(/\s+/g, '-').replace(/[^\w\u4e00-\u9fff-]/g, '').slice(0, 40) || 'memojuice' : 'memojuice'
    img.headers.set('Content-Disposition', `attachment; filename="memojuice-${slug}.png"`)
  }
  // Mild CDN caching — shares are mostly read-heavy and the artifact shape rarely changes
  img.headers.set('Cache-Control', 'public, max-age=300, s-maxage=3600')

  return img
}
