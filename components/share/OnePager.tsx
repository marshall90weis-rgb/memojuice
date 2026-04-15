import { Zap, ArrowRight, Target, TrendingUp, Rocket, CheckCircle2 } from 'lucide-react'
import Link from 'next/link'
import PersonaAvatar from '@/components/chat/PersonaAvatar'
import type { ArtifactData } from '@/lib/artifact'
import type { TextMap } from '@/lib/i18n'

interface OnePagerProps {
  artifact: ArtifactData
  t: TextMap
  /** When true, render a print-friendly layout (white background, page breaks disabled) */
  printMode?: boolean
  /** Pro user's custom watermark — overrides the default attribution when set */
  customWatermark?: string | null
}

// Themed one-pager layout used by:
//   - /share/[shareId] (web view, dark theme)
//   - browser print-to-PDF (forced light theme for paper)
//
// The section mapping is opinionated but truthful:
//   Marshall → First principles / problem framing
//   Jason    → Market judgment
//   Christal → Execution / MVP plan
export default function OnePager({ artifact, t, printMode = false, customWatermark }: OnePagerProps) {
  const { idea, christal, jason, marshall, nextSteps, pullQuote } = artifact
  const watermark = customWatermark ?? t.share.watermark

  return (
    <article className="one-pager max-w-2xl mx-auto">
      {/* ========== HEADER ========== */}
      <header className="flex items-center justify-between pb-6 border-b border-white/10">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-volt flex items-center justify-center">
            <Zap size={16} className="text-charcoal" fill="currentColor" />
          </div>
          <div>
            <div className="font-extrabold text-white text-lg leading-none">
              Memo<span className="text-volt">Juice</span>
            </div>
            <div className="text-[10px] uppercase tracking-widest text-white/40 mt-1">
              {t.share.ogTagline}
            </div>
          </div>
        </div>

        <div className="flex -space-x-2">
          {(['christal', 'jason', 'marshall'] as const).map((p) => (
            <PersonaAvatar key={p} personaId={p} size={30} className="ring-2 ring-charcoal" />
          ))}
        </div>
      </header>

      {/* ========== IDEA ========== */}
      <section className="mt-7">
        <div className="text-[10px] uppercase tracking-widest text-volt font-bold mb-2">
          {t.share.yourIdea}
        </div>
        <p className="text-xl text-white font-semibold leading-relaxed">{idea}</p>
      </section>

      {/* ========== PULL QUOTE ========== */}
      {pullQuote && (
        <blockquote className="mt-6 px-5 py-4 rounded-card bg-volt/8 border-l-4 border-volt">
          <p className="text-base text-white/95 leading-relaxed italic">“{pullQuote}”</p>
        </blockquote>
      )}

      {/* ========== MARSHALL — FIRST PRINCIPLES ========== */}
      {marshall.analysis && (
        <Section
          icon={<Target size={18} />}
          accent="#F59E0B"
          label={t.share.firstPrinciple}
          body={marshall.analysis}
          bullets={marshall.bullets}
        />
      )}

      {/* ========== JASON — MARKET ========== */}
      {jason.analysis && (
        <Section
          icon={<TrendingUp size={18} />}
          accent="#34D399"
          label={t.share.market}
          body={jason.analysis}
          bullets={jason.bullets}
        />
      )}

      {/* ========== CHRISTAL — MVP ========== */}
      {christal.analysis && (
        <Section
          icon={<Rocket size={18} />}
          accent="#A78BFA"
          label={t.share.mvp}
          body={christal.analysis}
          bullets={christal.bullets}
        />
      )}

      {/* ========== NEXT STEPS ========== */}
      {nextSteps.length > 0 && (
        <section className="mt-8 p-5 rounded-card bg-volt/10 border border-volt/30">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle2 size={16} className="text-volt" />
            <span className="text-sm font-extrabold text-white">{t.share.nextSteps}</span>
          </div>
          <ol className="space-y-2.5">
            {nextSteps.map((step, i) => (
              <li key={i} className="flex gap-3 items-start">
                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-volt text-charcoal text-[11px] font-extrabold flex items-center justify-center mt-0.5">
                  {i + 1}
                </span>
                <span className="text-sm text-white/90 leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* ========== FOOTER — watermark + CTA ========== */}
      <footer className="mt-10 pt-6 border-t border-white/10">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="text-xs text-white/35">
            {watermark}
          </div>
          {!printMode && (
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-volt hover:text-volt/80 transition-colors"
            >
              {t.share.analyzeYours}
              <ArrowRight size={12} />
            </Link>
          )}
        </div>
      </footer>
    </article>
  )
}

function Section({
  icon,
  accent,
  label,
  body,
  bullets,
}: {
  icon: React.ReactNode
  accent: string
  label: string
  body: string
  bullets: string[]
}) {
  return (
    <section className="mt-8">
      <div className="flex items-center gap-2 mb-2.5" style={{ color: accent }}>
        <span>{icon}</span>
        <span className="text-xs font-extrabold uppercase tracking-widest">{label}</span>
      </div>
      <p className="text-sm text-white/85 leading-relaxed whitespace-pre-wrap">{body}</p>
      {bullets.length > 1 && (
        <ul className="mt-3 space-y-1.5 pl-1">
          {bullets.slice(1).map((b, i) => (
            <li key={i} className="flex gap-2 items-start text-sm text-white/70">
              <span className="text-white/30 mt-0.5">·</span>
              <span className="leading-relaxed">{b}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
