'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, Search, Filter } from 'lucide-react'
import Link from 'next/link'
import BottomNav from '@/components/ui/BottomNav'
import type { PersonaId } from '@/lib/personas'

// Mock data — replace with real Supabase queries
const MOCK_INSIGHTS = [
  {
    id: '1',
    memo_text: 'I want to start a newsletter about productivity systems for remote workers who feel overwhelmed...',
    persona: 'christal' as PersonaId,
    title: 'Remote Productivity Newsletter: The Sustainable Edge',
    score: 85,
    score_label: 'Energy',
    created_at: '2026-04-03T10:30:00Z',
  },
  {
    id: '2',
    memo_text: 'There is a clear gap in the market for B2B SaaS tools targeting freelance designers needing project management...',
    persona: 'jason' as PersonaId,
    title: 'Designer PM Tool: $2.1B Underserved Market',
    score: 72,
    score_label: 'Confidence',
    created_at: '2026-04-02T15:00:00Z',
  },
  {
    id: '3',
    memo_text: 'What if the real problem with online courses is not the content but the completion rate and community...',
    persona: 'marshall' as PersonaId,
    title: 'The Completion Problem: Education Reimagined',
    score: 91,
    score_label: 'Fire',
    created_at: '2026-04-01T09:00:00Z',
  },
  {
    id: '4',
    memo_text: 'I keep thinking about building a tool that helps small business owners track their cash flow without hiring an accountant...',
    persona: 'christal' as PersonaId,
    title: 'CashFlow Buddy: 15 Minutes to Financial Clarity',
    score: 78,
    score_label: 'Energy',
    created_at: '2026-03-31T14:00:00Z',
  },
]

const PERSONA_COLORS: Record<PersonaId, string> = {
  christal: '#A78BFA',
  jason: '#34D399',
  marshall: '#F59E0B',
}

const PERSONA_EMOJIS: Record<PersonaId, string> = {
  christal: '',
  jason: '',
  marshall: '',
}

const PERSONA_BADGE: Record<PersonaId, string> = {
  christal: 'persona-badge-christal',
  jason: 'persona-badge-jason',
  marshall: 'persona-badge-marshall',
}

type FilterType = 'all' | PersonaId

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const days = Math.floor(diff / 86400000)
  if (days === 0) return 'Today'
  if (days === 1) return 'Yesterday'
  return `${days}d ago`
}

export default function InsightsPage() {
  const [filter, setFilter] = useState<FilterType>('all')
  const [search, setSearch] = useState('')

  const filtered = MOCK_INSIGHTS.filter((item) => {
    const matchesPersona = filter === 'all' || item.persona === filter
    const matchesSearch =
      !search ||
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.memo_text.toLowerCase().includes(search.toLowerCase())
    return matchesPersona && matchesSearch
  })

  return (
    <div className="min-h-screen bg-charcoal">
      <header className="px-5 pt-14 pb-4 max-w-lg mx-auto">
        <h1 className="text-2xl font-extrabold text-white mb-1">Insights</h1>
        <p className="text-sm text-white/40">{MOCK_INSIGHTS.length} ideas analyzed</p>
      </header>

      <main className="px-5 pb-2 max-w-lg mx-auto space-y-5 page-content">

        {/* Search */}
        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
          <input
            type="text"
            placeholder="Search ideas..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-keep pl-9 text-sm"
          />
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 scrollbar-hide overflow-x-auto pb-1">
          {(['all', 'christal', 'jason', 'marshall'] as FilterType[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`flex-shrink-0 px-4 py-1.5 rounded-pill text-xs font-bold uppercase tracking-widest transition-all duration-150
                ${filter === f
                  ? 'bg-volt text-charcoal'
                  : 'bg-white/8 text-white/50 hover:bg-white/12'
                }`}
            >
              {f === 'all' ? 'All' : `${PERSONA_EMOJIS[f as PersonaId]} ${f}`}
            </button>
          ))}
          <Filter size={14} className="text-white/25 flex-shrink-0 mt-2.5 ml-1" />
        </div>

        {/* Insight Cards */}
        {filtered.length === 0 ? (
          <div className="text-center py-16 text-white/30">
            <p className="text-sm">No insights found</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: idx * 0.05 }}
                className="rounded-card p-4 bg-white/5 border border-white/8 cursor-pointer hover:bg-white/8 transition-colors active:scale-[0.99] duration-150"
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <span className={`persona-badge ${PERSONA_BADGE[item.persona]}`}>
                    {PERSONA_EMOJIS[item.persona]} {item.persona}
                  </span>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <TrendingUp size={12} style={{ color: PERSONA_COLORS[item.persona] }} />
                    <span className="text-sm font-bold" style={{ color: PERSONA_COLORS[item.persona] }}>
                      {item.score}
                    </span>
                    <span className="text-xs text-white/25">{item.score_label}</span>
                  </div>
                </div>

                <h3 className="text-sm font-bold text-white mb-1.5 leading-snug">{item.title}</h3>
                <p className="text-xs text-white/50 line-clamp-2 leading-relaxed">{item.memo_text}</p>

                <div className="flex items-center justify-between mt-3">
                  <span className="text-xs text-white/25">{timeAgo(item.created_at)}</span>
                  <Link
                    href={`/insights/${item.id}`}
                    className="text-xs font-semibold text-volt/70 hover:text-volt transition-colors"
                    onClick={(e) => e.stopPropagation()}
                  >
                    View full →
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* New memo CTA */}
        <Link href="/record">
          <div className="flex items-center justify-center gap-2 py-4 rounded-card border border-dashed border-white/15 text-white/30 hover:border-volt/30 hover:text-volt/60 transition-colors cursor-pointer">
            <span className="text-xl">+</span>
            <span className="text-sm font-medium">New memo</span>
          </div>
        </Link>

      </main>

      <BottomNav />
    </div>
  )
}
