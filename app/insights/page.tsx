'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, Search, Filter } from 'lucide-react'
import Link from 'next/link'
import BottomNav from '@/components/ui/BottomNav'
import type { PersonaId } from '@/lib/personas'

interface ProjectItem {
  id: string
  title: string
  persona: PersonaId
  preview: string
  created_at: string
}

const PERSONA_COLORS: Record<PersonaId, string> = {
  christal: '#A78BFA',
  jason: '#34D399',
  marshall: '#F59E0B',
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

// Determine which persona "led" the analysis based on first AI reply
function getLeadPersona(messages: Array<{ role: string }>): PersonaId {
  const first = messages.find((m) => m.role !== 'user')
  if (first?.role === 'jason' || first?.role === 'marshall') return first.role as PersonaId
  return 'christal'
}

export default function InsightsPage() {
  const [items, setItems] = useState<ProjectItem[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<FilterType>('all')
  const [search, setSearch] = useState('')

  useEffect(() => {
    async function load() {
      try {
        const [projectsRes] = await Promise.all([
          fetch('/api/projects').then((r) => r.json()) as Promise<{ projects?: Array<{ id: string; title: string; created_at: string }> }>,
        ])

        const projects = projectsRes.projects ?? []

        // Fetch first AI message for each project to use as preview
        const enriched = await Promise.all(
          projects.map(async (p) => {
            try {
              const msgRes = await fetch(`/api/projects/${p.id}/messages`)
              const msgData = await msgRes.json() as { messages?: Array<{ role: string; content: string }> }
              const msgs = msgData.messages ?? []
              const firstAI = msgs.find((m) => m.role !== 'user')
              const persona = getLeadPersona(msgs)
              return {
                id: p.id,
                title: p.title,
                persona,
                preview: firstAI?.content.slice(0, 120) ?? '',
                created_at: p.created_at,
              } satisfies ProjectItem
            } catch {
              return {
                id: p.id,
                title: p.title,
                persona: 'christal' as PersonaId,
                preview: '',
                created_at: p.created_at,
              } satisfies ProjectItem
            }
          })
        )

        setItems(enriched)
      } catch {
        // Silent fail
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [])

  const filtered = items.filter((item) => {
    const matchesPersona = filter === 'all' || item.persona === filter
    const matchesSearch =
      !search ||
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.preview.toLowerCase().includes(search.toLowerCase())
    return matchesPersona && matchesSearch
  })

  return (
    <div className="min-h-screen bg-charcoal">
      <header className="px-5 pt-14 pb-4 max-w-lg mx-auto">
        <h1 className="text-2xl font-extrabold text-white mb-1">Insights</h1>
        <p className="text-sm text-white/40">{items.length} ideas analyzed</p>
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
              {f === 'all' ? 'All' : f}
            </button>
          ))}
          <Filter size={14} className="text-white/25 flex-shrink-0 mt-2.5 ml-1" />
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-6 h-6 rounded-full border-2 border-volt/30 border-t-volt animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-white/30">
            <p className="text-sm">{items.length === 0 ? 'No ideas yet' : 'No results found'}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: idx * 0.05 }}
              >
                <Link href={`/chat?projectId=${item.id}`}>
                  <div className="rounded-card p-4 bg-white/5 border border-white/8 cursor-pointer hover:bg-white/8 transition-colors active:scale-[0.99] duration-150">
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <span className={`persona-badge ${PERSONA_BADGE[item.persona]}`}>
                        {item.persona}
                      </span>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <TrendingUp size={12} style={{ color: PERSONA_COLORS[item.persona] }} />
                      </div>
                    </div>

                    <h3 className="text-sm font-bold text-white mb-1.5 leading-snug">{item.title}</h3>
                    {item.preview && (
                      <p className="text-xs text-white/50 line-clamp-2 leading-relaxed">{item.preview}</p>
                    )}

                    <div className="flex items-center justify-between mt-3">
                      <span className="text-xs text-white/25">{timeAgo(item.created_at)}</span>
                      <span className="text-xs font-semibold text-volt/70">
                        View full →
                      </span>
                    </div>
                  </div>
                </Link>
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
