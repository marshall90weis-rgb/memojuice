'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { User, Zap, Star, ChevronRight } from 'lucide-react'
import BottomNav from '@/components/ui/BottomNav'
import { getAllPersonas } from '@/lib/personas'
import type { PersonaId } from '@/lib/personas'
import { useLanguage } from '@/contexts/LanguageContext'
import type { Lang } from '@/lib/i18n'

const SIDE_HUSTLE_CATEGORIES = [
  'Content Creation', 'SaaS / Software', 'Consulting', 'E-commerce',
  'Education / Courses', 'Freelancing', 'Newsletter', 'Other',
]

export default function ProfilePage() {
  const [preferredPersona, setPreferredPersona] = useState<PersonaId>('christal')
  const [category, setCategory] = useState('Content Creation')
  const personas = getAllPersonas()
  const { lang, t, setLang } = useLanguage()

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
