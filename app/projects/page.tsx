'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, MessageSquare, ChevronRight, LogIn } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import BottomNav from '@/components/ui/BottomNav'
import WelcomeModal from '@/components/ui/WelcomeModal'
import DailyBriefCard from '@/components/ui/DailyBriefCard'
import PersonaAvatar from '@/components/chat/PersonaAvatar'
import { useLanguage } from '@/contexts/LanguageContext'
import { createBrowserClient } from '@supabase/ssr'

interface Project {
  id: string
  title: string
  created_at: string
  updated_at: string
}

const PERSONA_IDS = ['christal', 'jason', 'marshall'] as const

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const router = useRouter()
  const { t } = useLanguage()

  useEffect(() => {
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )
    supabase.auth.getUser().then(({ data }) => {
      setUserEmail(data.user?.email ?? null)
    })
  }, [])

  useEffect(() => {
    fetch('/api/projects')
      .then((r) => r.json())
      .then((data) => setProjects(data.projects ?? []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  function formatTime(ts: string) {
    const d = new Date(ts)
    const now = new Date()
    const diff = now.getTime() - d.getTime()
    if (diff < 60000) return t.projects.justNow
    if (diff < 3600000) return t.projects.minutesAgo(Math.floor(diff / 60000))
    if (diff < 86400000) return t.projects.hoursAgo(Math.floor(diff / 3600000))
    return t.projects.daysAgo(Math.floor(diff / 86400000))
  }

  function handlePressStart(projectId: string) {
    longPressTimerRef.current = setTimeout(() => {
      setDeleteConfirmId(projectId)
    }, 500)
  }

  function handlePressEnd() {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current)
      longPressTimerRef.current = null
    }
  }

  async function handleDelete(projectId: string) {
    setDeletingId(projectId)
    try {
      const res = await fetch(`/api/projects/${projectId}`, { method: 'DELETE' })
      if (res.ok) {
        setProjects((prev) => prev.filter((p) => p.id !== projectId))
      }
    } catch {
      // Silent fail — project stays in list
    } finally {
      setDeletingId(null)
      setDeleteConfirmId(null)
    }
  }

  return (
    <div className="min-h-screen bg-charcoal">
      <header className="px-5 pt-14 pb-6">
        <div className="max-w-lg mx-auto flex items-start justify-between">
          <div>
            <p className="text-label uppercase tracking-widest text-white/40 mb-1">
              {t.projects.pageLabel}
            </p>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">
              Memo<span className="text-volt">Juice</span>
            </h1>
          </div>

          {userEmail ? (
            <Link href="/profile">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-pill bg-white/8 border border-white/10 hover:bg-white/12 transition-colors">
                <div className="w-5 h-5 rounded-full bg-volt/20 flex items-center justify-center">
                  <span className="text-xs font-bold text-volt">{userEmail[0].toUpperCase()}</span>
                </div>
                <span className="text-xs text-white/60 max-w-[100px] truncate">{userEmail}</span>
              </div>
            </Link>
          ) : (
            <Link href="/auth/login">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-pill bg-white/8 border border-white/10 hover:bg-white/12 transition-colors">
                <LogIn size={13} className="text-white/50" />
                <span className="text-xs font-semibold text-white/60">{t.common.login}</span>
              </div>
            </Link>
          )}
        </div>
      </header>

      <main className="px-5 pb-24 max-w-lg mx-auto space-y-4">
        {/* Daily partner tip — rotating */}
        <DailyBriefCard />

        {/* New project CTA */}
        <Link href="/record">
          <div className="relative overflow-hidden rounded-card bg-volt p-5 cursor-pointer active:scale-[0.98] transition-transform">
            <div className="absolute -right-6 -top-6 w-28 h-28 rounded-full bg-white/10" />
            <div className="relative z-10 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-charcoal flex items-center justify-center">
                <Plus size={22} className="text-volt" />
              </div>
              <div>
                <p className="font-extrabold text-charcoal text-lg leading-tight">{t.projects.newProject}</p>
                <p className="text-charcoal/60 text-sm">{t.projects.newProjectSub}</p>
              </div>
            </div>
          </div>
        </Link>

        {/* Project list */}
        {loading ? (
          <div className="flex justify-center py-8">
            <div className="w-6 h-6 rounded-full border-2 border-volt/30 border-t-volt animate-spin" />
          </div>
        ) : projects.length === 0 ? (
          <div className="text-center py-12 space-y-3">
            <div className="flex justify-center -space-x-3">
              {PERSONA_IDS.map((p) => (
                <PersonaAvatar key={p} personaId={p} size={40} className="ring-2 ring-charcoal opacity-40" />
              ))}
            </div>
            <p className="text-white/30 text-sm">{t.projects.empty}</p>
            <p className="text-white/20 text-xs">{t.projects.emptySub}</p>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-label uppercase tracking-widest text-white/40 mb-3">
              {t.projects.recentLabel}
            </p>
            {projects.map((project, i) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05, duration: 0.25 }}
              >
                <div
                  className="relative flex items-center gap-3 p-4 rounded-card bg-white/5 border border-white/8 hover:bg-white/8 transition-colors cursor-pointer active:scale-[0.99] select-none"
                  onMouseDown={() => handlePressStart(project.id)}
                  onMouseUp={handlePressEnd}
                  onMouseLeave={handlePressEnd}
                  onTouchStart={() => handlePressStart(project.id)}
                  onTouchEnd={handlePressEnd}
                  onClick={() => {
                    if (!deleteConfirmId) router.push(`/chat?projectId=${project.id}`)
                  }}
                >
                  {/* Avatar stack */}
                  <div className="flex -space-x-2 flex-shrink-0">
                    {PERSONA_IDS.map((p) => (
                      <PersonaAvatar key={p} personaId={p} size={28} className="ring-1.5 ring-charcoal" />
                    ))}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{project.title}</p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <MessageSquare size={10} className="text-white/30" />
                      <p className="text-xs text-white/30">{formatTime(project.updated_at)}</p>
                    </div>
                  </div>

                  <ChevronRight size={16} className="text-white/20 flex-shrink-0" />

                  {/* Delete confirmation overlay */}
                  <AnimatePresence>
                    {deleteConfirmId === project.id && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        className="absolute inset-0 rounded-card bg-red-500/15 border border-red-500/30 flex items-center justify-between px-4"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <span className="text-sm text-red-400 font-medium">{t.projects.deleteConfirm}</span>
                        <div className="flex gap-2">
                          <button
                            onClick={() => setDeleteConfirmId(null)}
                            className="px-3 py-1 text-xs text-white/60 hover:text-white rounded-lg bg-white/8 transition-colors"
                          >
                            {t.common.cancel}
                          </button>
                          <button
                            onClick={() => handleDelete(project.id)}
                            disabled={deletingId === project.id}
                            className="px-3 py-1 text-xs text-white font-semibold rounded-lg bg-red-500/80 hover:bg-red-500 transition-colors disabled:opacity-50"
                          >
                            {deletingId === project.id ? t.common.deleting : t.common.delete}
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>

      <BottomNav />
      <WelcomeModal />
    </div>
  )
}
