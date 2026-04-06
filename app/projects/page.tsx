'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Plus, MessageSquare, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import BottomNav from '@/components/ui/BottomNav'
import PersonaAvatar from '@/components/chat/PersonaAvatar'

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
  const router = useRouter()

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
    if (diff < 60000) return '刚刚'
    if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`
    return `${Math.floor(diff / 86400000)}天前`
  }

  return (
    <div className="min-h-screen bg-charcoal">
      <header className="px-5 pt-14 pb-6">
        <div className="max-w-lg mx-auto">
          <p className="text-label uppercase tracking-widest text-white/40 mb-1">
            我的项目
          </p>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">
            Memo<span className="text-volt">Juice</span>
          </h1>
        </div>
      </header>

      <main className="px-5 pb-24 max-w-lg mx-auto space-y-4">
        {/* New project CTA */}
        <Link href="/record">
          <div className="relative overflow-hidden rounded-card bg-volt p-5 cursor-pointer active:scale-[0.98] transition-transform">
            <div className="absolute -right-6 -top-6 w-28 h-28 rounded-full bg-white/10" />
            <div className="relative z-10 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-charcoal flex items-center justify-center">
                <Plus size={22} className="text-volt" />
              </div>
              <div>
                <p className="font-extrabold text-charcoal text-lg leading-tight">新建讨论项目</p>
                <p className="text-charcoal/60 text-sm">输入想法，三位合伙人同时分析</p>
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
            <p className="text-white/30 text-sm">还没有讨论项目</p>
            <p className="text-white/20 text-xs">点击上方创建第一个</p>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-label uppercase tracking-widest text-white/40 mb-3">
              最近讨论
            </p>
            {projects.map((project, i) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05, duration: 0.25 }}
              >
                <Link href={`/chat/${project.id}`}>
                  <div className="flex items-center gap-3 p-4 rounded-card bg-white/5 border border-white/8 hover:bg-white/8 transition-colors cursor-pointer active:scale-[0.99]">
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
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  )
}
