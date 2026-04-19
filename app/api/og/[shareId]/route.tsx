import { ImageResponse } from 'next/og'
import { NextRequest } from 'next/server'
import { getSharedAnalysis } from '@/lib/supabase-auth'
import { extractArtifact } from '@/lib/artifact'

// Dynamic 1200x630 OG image — designed as a "debate-style dual-bubble" card.
// The visual story: two AI partners (Marshall, Jason) take contrasting angles
// on the same idea. Tension > monologue → higher CTR on social.
//
// - Used as the og:image for /share/[shareId] and /i/[slug] (rich link previews)
// - Doubles as the downloadable social card — pass ?download=1 to get
//   Content-Disposition: attachment.
//
// Runtime: nodejs — we need the Supabase server client which relies on node APIs.

export const runtime = 'nodejs'

export function generateStaticParams() {
  return []
}

// Palette — matches DESIGN.md tokens
const CHARCOAL = '#1a1b1c'
const VOLT = '#CEFA05'
const PERSONA = {
  marshall: { bg: '#F59E0B', soft: 'rgba(245, 158, 11, 0.12)', label: 'Marshall', tag: 'First Principles' },
  jason: { bg: '#34D399', soft: 'rgba(52, 211, 153, 0.12)', label: 'Jason', tag: 'Market Take' },
} as const

function truncate(s: string, max: number): string {
  const t = (s ?? '').replace(/\s+/g, ' ').trim()
  if (t.length <= max) return t
  return t.slice(0, max - 1) + '…'
}

// Pick the first 1-2 sentences from a longer analysis for the speech bubble.
function shortQuote(text: string, max: number): string {
  if (!text) return ''
  const cleaned = text.replace(/\s+/g, ' ').trim()
  const match = cleaned.match(/^(.+?[。！？!?.])(\s|$)/)
  const sentence = match ? match[1] : cleaned
  return truncate(sentence, max)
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
  const marshallQuote = shortQuote(artifact?.marshall.analysis ?? '', 160)
    || 'Strip the assumption to its atom — what is actually true here?'
  const jasonQuote = shortQuote(artifact?.jason.analysis ?? '', 160)
    || 'Pricing is the loudest market signal. Test before you build.'

  // Pro custom watermark wins; otherwise the default attribution drives the growth loop.
  const watermark = (shared as { customWatermark?: string | null } | null)?.customWatermark
    ?? 'Analyzed by Christal · Jason · Marshall · memojuice.app'

  const img = new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          background: CHARCOAL,
          padding: '52px 60px',
          position: 'relative',
          fontFamily: 'system-ui, -apple-system, "Segoe UI", "PingFang SC", sans-serif',
        }}
      >
        {/* Volt glow accents — top-left + bottom-right for visual depth */}
        <div
          style={{
            position: 'absolute',
            top: -160,
            left: -160,
            width: 460,
            height: 460,
            borderRadius: 9999,
            background: 'radial-gradient(closest-side, rgba(206,250,5,0.18), rgba(206,250,5,0))',
            display: 'flex',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: -180,
            right: -180,
            width: 520,
            height: 520,
            borderRadius: 9999,
            background: 'radial-gradient(closest-side, rgba(206,250,5,0.14), rgba(206,250,5,0))',
            display: 'flex',
          }}
        />

        {/* Header — logo + title */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: VOLT,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 26,
                fontWeight: 900,
                color: CHARCOAL,
              }}
            >
              ⚡
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ fontSize: 24, fontWeight: 900, color: '#fff', letterSpacing: -0.3 }}>
                Memo<span style={{ color: VOLT }}>Juice</span>
              </div>
              <div
                style={{
                  fontSize: 11,
                  color: 'rgba(255,255,255,0.45)',
                  marginTop: 2,
                  letterSpacing: 2,
                  textTransform: 'uppercase',
                }}
              >
                AI Startup Council
              </div>
            </div>
          </div>

          {/* Idea badge — top-right */}
          <div
            style={{
              maxWidth: 540,
              display: 'flex',
              padding: '10px 16px',
              borderRadius: 14,
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.1)',
              fontSize: 18,
              fontWeight: 700,
              color: '#fff',
              lineHeight: 1.2,
              textAlign: 'right',
            }}
          >
            {truncate(title, 70)}
          </div>
        </div>

        {/* Center "VS" debate row — Marshall left, Jason right */}
        <div
          style={{
            display: 'flex',
            alignItems: 'stretch',
            justifyContent: 'space-between',
            gap: 24,
            marginTop: 38,
            flex: 1,
          }}
        >
          {/* Marshall bubble (left, amber) */}
          <Bubble
            persona={PERSONA.marshall}
            quote={marshallQuote}
            tilt={-2}
            align="left"
          />

          {/* VS divider */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              minWidth: 60,
              gap: 6,
            }}
          >
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: 9999,
                background: VOLT,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 22,
                fontWeight: 900,
                color: CHARCOAL,
                boxShadow: '0 8px 24px rgba(206,250,5,0.35)',
              }}
            >
              vs
            </div>
            <div
              style={{
                fontSize: 10,
                color: 'rgba(255,255,255,0.45)',
                letterSpacing: 2,
                textTransform: 'uppercase',
                display: 'flex',
              }}
            >
              Debate
            </div>
          </div>

          {/* Jason bubble (right, green) */}
          <Bubble
            persona={PERSONA.jason}
            quote={jasonQuote}
            tilt={2}
            align="right"
          />
        </div>

        {/* Footer — Christal pill + watermark */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: 28,
            paddingTop: 18,
            borderTop: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '8px 16px 8px 8px',
              borderRadius: 9999,
              background: 'rgba(167,139,250,0.12)',
              border: '1px solid rgba(167,139,250,0.25)',
            }}
          >
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 9999,
                background: '#A78BFA',
                color: CHARCOAL,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 14,
                fontWeight: 900,
              }}
            >
              C
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
              <span style={{ fontSize: 14, fontWeight: 700, color: '#fff', display: 'flex' }}>
                Christal
              </span>
              <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.5)', display: 'flex' }}>
                + execution plan inside
              </span>
            </div>
          </div>

          <div
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}
          >
            <div style={{ fontSize: 14, color: VOLT, fontWeight: 800, display: 'flex' }}>
              memojuice.app
            </div>
            <div
              style={{
                fontSize: 11,
                color: 'rgba(255,255,255,0.4)',
                marginTop: 3,
                display: 'flex',
              }}
            >
              {truncate(watermark, 80)}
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

// Tilted speech bubble for one persona.
function Bubble({
  persona,
  quote,
  tilt,
  align,
}: {
  persona: { bg: string; soft: string; label: string; tag: string }
  quote: string
  tilt: number
  align: 'left' | 'right'
}) {
  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        transform: `rotate(${tilt}deg)`,
      }}
    >
      {/* Header — avatar pill */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          alignSelf: align === 'left' ? 'flex-start' : 'flex-end',
        }}
      >
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 9999,
            background: persona.bg,
            color: CHARCOAL,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 18,
            fontWeight: 900,
          }}
        >
          {persona.label[0]}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
          <span style={{ fontSize: 16, fontWeight: 800, color: '#fff', display: 'flex' }}>
            {persona.label}
          </span>
          <span
            style={{
              fontSize: 10,
              color: persona.bg,
              letterSpacing: 1.5,
              textTransform: 'uppercase',
              fontWeight: 700,
              display: 'flex',
            }}
          >
            {persona.tag}
          </span>
        </div>
      </div>

      {/* Speech bubble */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          padding: '20px 22px',
          borderRadius: 22,
          background: persona.soft,
          border: `2px solid ${persona.bg}`,
          boxShadow: `0 12px 30px rgba(0,0,0,0.25)`,
          fontSize: 21,
          lineHeight: 1.4,
          color: '#fff',
          fontWeight: 500,
        }}
      >
        “{quote}”
      </div>
    </div>
  )
}
