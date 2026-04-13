'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { User, Zap, Star, ChevronRight, Crown } from 'lucide-react'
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
  }, [])

  return (
    <div className="min-h-screen bg-charcoal">
      <header className="px-5 pt-14 pb-4 max-w-lg mx-auto">
        <h1 className="text-2xl font-extrabold text-white mb-1">Profile</h1>
        <p className="text-sm text-white/40">Your MemoJuice setup</p>
      </header>

      <main className="px-5 pb-2 max-w-lg mx-auto space-y-6 page-content">

        {/* Avatar Block */}
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-keep-purple/30 border-2 border-keep-purple/50 flex items-center justify-center">
            <User size={28} className="text-white/60" />
          </div>
          <div>
            <p className="font-bold text-white text-lg">Side Hustler</p>
            <p className="text-sm text-white/40">12 memos · 36 insights</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Streak', value: '7d', icon: Zap, color: '#CEFA05' },
            { label: 'Best Score', value: '91', icon: Star, color: '#F59E0B' },
            { label: 'Memos', value: '12', icon: null, color: '#A78BFA' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="stat-block !bg-white/5">
              <div className="flex items-center gap-1">
                {Icon && <Icon size={14} style={{ color }} />}
                <span className="stat-value text-white text-xl">{value}</span>
              </div>
              <span className="stat-label text-white/30">{label}</span>
            </div>
          ))}
        </div>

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
          <p className="text-label uppercase tracking-widest text-white/40">Default Partner</p>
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
          <p className="text-label uppercase tracking-widest text-white/40">My Focus Area</p>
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

        {/* Settings Links */}
        <div className="rounded-card border border-white/8 overflow-hidden">
          {[
            { label: 'Connect Supabase', sub: 'Sync your memos across devices' },
            { label: 'API Keys', sub: 'Configure your AI providers' },
            { label: 'Notifications', sub: 'Daily hustle reminders' },
          ].map((item, i) => (
            <button
              key={item.label}
              className={`w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors text-left
                ${i > 0 ? 'border-t border-white/8' : ''}`}
            >
              <div>
                <p className="text-sm font-semibold text-white">{item.label}</p>
                <p className="text-xs text-white/40 mt-0.5">{item.sub}</p>
              </div>
              <ChevronRight size={16} className="text-white/25 flex-shrink-0" />
            </button>
          ))}
        </div>

        <p className="text-center text-xs text-white/20 pb-4">
          MemoJuice v0.1.0 · Built with Anthropic + Groq
        </p>

      </main>

      <BottomNav />
    </div>
  )
}
