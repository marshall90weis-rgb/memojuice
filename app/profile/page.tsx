'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Zap, Crown } from 'lucide-react'
import Link from 'next/link'
import BottomNav from '@/components/ui/BottomNav'
import { getAllPersonas } from '@/lib/personas'
import type { PersonaId } from '@/lib/personas'
import { useLanguage } from '@/contexts/LanguageContext'
import type { Lang } from '@/lib/i18n'
import { createBrowserClient } from '@supabase/ssr'

const SIDE_HUSTLE_CATEGORIES = [
  'Content Creation', 'SaaS / Software', 'Consulting', 'E-commerce',
  'Education / Courses', 'Freelancing', 'Newsletter', 'Other',
]

export default function ProfilePage() {
  const [preferredPersona, setPreferredPersona] = useState<PersonaId>('christal')
  const [category, setCategory] = useState('Content Creation')
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [isPro, setIsPro] = useState(false)
  const [usageCount, setUsageCount] = useState<number | null>(null)
  const [watermark, setWatermark] = useState('')
  const [watermarkStatus, setWatermarkStatus] = useState<'idle' | 'saving' | 'saved'>('idle')
  const personas = getAllPersonas()
  const { lang, t, setLang } = useLanguage()

  useEffect(() => {
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )
    supabase.auth.getUser().then(({ data }) => {
      setUserEmail(data.user?.email ?? null)
    })

    fetch('/api/usage').then(async (r) => {
      if (r.ok) {
        const d = await r.json() as { used?: number; isPro?: boolean }
        setUsageCount(d.used ?? 0)
        setIsPro(d.isPro ?? false)
      }
    }).catch(() => {})

    fetch('/api/profile/watermark').then(async (r) => {
      if (r.ok) {
        const d = await r.json() as { watermark?: string | null }
        setWatermark(d.watermark ?? '')
      }
    }).catch(() => {})
  }, [])

  async function saveWatermark(next: string | null) {
    setWatermarkStatus('saving')
    try {
      const res = await fetch('/api/profile/watermark', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ watermark: next }),
      })
      if (res.ok) {
        const d = await res.json() as { watermark?: string | null }
        setWatermark(d.watermark ?? '')
        setWatermarkStatus('saved')
        setTimeout(() => setWatermarkStatus('idle'), 1500)
      } else {
        setWatermarkStatus('idle')
      }
    } catch {
      setWatermarkStatus('idle')
    }
  }

  return (
    <div className="min-h-screen bg-charcoal">
      <header className="px-5 pt-14 pb-4 max-w-lg mx-auto">
        <h1 className="text-2xl font-extrabold text-white mb-1">{t.profile.pageTitle}</h1>
        <p className="text-sm text-white/40">{t.profile.pageSubtitle}</p>
      </header>

      <main className="px-5 pb-2 max-w-lg mx-auto space-y-6 page-content">

        {/* Subscription Status */}
        <div className={`rounded-card p-4 border ${isPro ? 'border-volt/30 bg-volt/5' : 'border-white/10 bg-white/3'}`}>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              {isPro ? (
                <Crown size={16} className="text-volt" />
              ) : (
                <Zap size={16} className="text-white/40" />
              )}
              <span className="text-sm font-bold text-white">
                {isPro ? t.profile.proMember : t.profile.freeTier}
              </span>
              {isPro && (
                <span className="px-2 py-0.5 rounded-full bg-volt/20 text-volt text-xs font-bold">PRO</span>
              )}
            </div>
            {!isPro && (
              <Link
                href="/pricing"
                className="text-xs font-bold text-volt hover:text-volt/80 transition-colors"
              >
                {t.profile.upgradePro}
              </Link>
            )}
          </div>

          {!isPro && usageCount !== null && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs text-white/40">{t.profile.monthlyUsage}</span>
                <span className="text-xs font-bold text-white/60">{usageCount}/3</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/8 overflow-hidden">
                <div
                  className="h-full rounded-full bg-volt transition-all"
                  style={{ width: `${Math.min((usageCount / 3) * 100, 100)}%` }}
                />
              </div>
            </div>
          )}

          {isPro && (
            <form action="/api/stripe/portal" method="POST">
              <button
                type="submit"
                className="text-xs text-white/40 hover:text-white/60 transition-colors underline"
              >
                {t.profile.manageSubscription}
              </button>
            </form>
          )}

          {!userEmail && (
            <p className="text-xs text-white/30 mt-2">
              <Link href="/auth/login" className="text-volt/70 hover:text-volt underline">
                {t.profile.loginPrompt}
              </Link>{' '}
              {t.profile.syncDevices}
            </p>
          )}
        </div>

        {/* Custom watermark (Pro feature) */}
        {userEmail && (
          <div className="space-y-2">
            <p className="text-label uppercase tracking-widest text-white/40">
              {t.profile.watermarkTitle}
            </p>
            <p className="text-xs text-white/40 leading-relaxed">
              {isPro ? t.profile.watermarkHintPro : t.profile.watermarkHintFree}
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                value={watermark}
                onChange={(e) => setWatermark(e.target.value)}
                placeholder={t.profile.watermarkPlaceholder}
                maxLength={80}
                disabled={!isPro}
                className="flex-1 px-3 py-2 rounded-card bg-white/5 border border-white/10 text-white text-sm placeholder-white/25 focus:outline-none focus:border-volt/50 focus:bg-white/8 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              />
              <button
                onClick={() => saveWatermark(watermark.trim() || null)}
                disabled={!isPro || watermarkStatus === 'saving'}
                className="px-4 rounded-pill bg-volt text-charcoal font-bold text-xs hover:bg-volt/90 active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {watermarkStatus === 'saving'
                  ? t.profile.watermarkSaving
                  : watermarkStatus === 'saved'
                  ? t.profile.watermarkSaved
                  : t.profile.watermarkSave}
              </button>
            </div>
            {isPro && watermark && (
              <button
                onClick={() => saveWatermark(null)}
                disabled={watermarkStatus === 'saving'}
                className="text-xs text-white/40 hover:text-white/70 transition-colors underline disabled:opacity-40"
              >
                {t.profile.watermarkReset}
              </button>
            )}
          </div>
        )}

        {/* Language Switch */}
        <div className="space-y-3">
          <p className="text-label uppercase tracking-widest text-white/40">{t.profile.language}</p>
          <div className="flex gap-1 p-1 rounded-full bg-white/5 w-fit">
            {(['zh', 'en'] as Lang[]).map((l) => (
              <button
                key={l}
                onClick={() => setLang(l)}
                className={`px-5 py-1.5 rounded-full text-sm font-semibold transition-all duration-150
                  ${lang === l
                    ? 'bg-volt text-charcoal'
                    : 'text-white/40 hover:text-white/70'
                  }`}
              >
                {l === 'zh' ? t.profile.langZh : t.profile.langEn}
              </button>
            ))}
          </div>
        </div>

        {/* Preferred Persona */}
        <div className="space-y-3">
          <p className="text-label uppercase tracking-widest text-white/40">{t.profile.defaultPartner}</p>
          <div className="grid grid-cols-3 gap-3">
            {personas.map((p) => (
              <motion.button
                key={p.id}
                onClick={() => setPreferredPersona(p.id)}
                whileTap={{ scale: 0.95 }}
                className={`flex flex-col items-center gap-2 p-3 rounded-card border-2 transition-all duration-150
                  ${preferredPersona === p.id
                    ? 'border-current'
                    : 'border-white/10 bg-white/5'
                  }`}
                style={preferredPersona === p.id
                  ? { borderColor: p.color, background: `${p.color}12`, color: p.color }
                  : {}}
              >
                <span className="text-2xl">{p.emoji}</span>
                <p className={`text-xs font-bold ${preferredPersona === p.id ? '' : 'text-white/60'}`}>
                  {p.name}
                </p>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Side Hustle Category */}
        <div className="space-y-3">
          <p className="text-label uppercase tracking-widest text-white/40">{t.profile.focusArea}</p>
          <div className="flex flex-wrap gap-2">
            {SIDE_HUSTLE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-pill text-xs font-semibold transition-all duration-150
                  ${category === cat
                    ? 'bg-volt text-charcoal'
                    : 'bg-white/8 text-white/50 hover:bg-white/12'
                  }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <p className="text-center text-xs text-white/20 pb-4">
          MemoJuice v0.1.0
        </p>

      </main>

      <BottomNav />
    </div>
  )
}
