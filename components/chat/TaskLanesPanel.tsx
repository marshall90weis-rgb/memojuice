'use client'

import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'
import { parseLines, type ActionPlanData } from './ActionPlanCard'
import { getTaskState, setTaskChecked } from '@/lib/task-storage'

const PERSONA_CONFIG = {
  christal: { color: '#A78BFA', key: 'christal' as const },
  jason:    { color: '#34D399', key: 'jason' as const },
  marshall: { color: '#F59E0B', key: 'marshall' as const },
} as const

type PersonaKey = keyof typeof PERSONA_CONFIG

interface TaskLanesPanelProps {
  projectId: string
  data: ActionPlanData
}

export default function TaskLanesPanel({ projectId, data }: TaskLanesPanelProps) {
  const { t } = useLanguage()
  // Hydrate directly from localStorage on mount.
  // Parent passes `key={data.roundId}` so a new round remounts the component.
  const [checked, setChecked] = useState<Record<string, boolean>>(() =>
    getTaskState(projectId, data.roundId)
  )

  // Parsed lanes (memoized — stable across checkbox flips)
  const lanes = useMemo(() => {
    return (['christal', 'jason', 'marshall'] as PersonaKey[])
      .map((personaId) => ({
        personaId,
        lines: parseLines(data[personaId] ?? ''),
      }))
      .filter((l) => l.lines.length > 0)
  }, [data])

  const totalCount = useMemo(
    () => lanes.reduce((n, l) => n + l.lines.length, 0),
    [lanes]
  )
  const doneCount = useMemo(
    () => Object.values(checked).filter(Boolean).length,
    [checked]
  )

  function toggle(taskKey: string) {
    setChecked((prev) => {
      const next = !prev[taskKey]
      setTaskChecked(projectId, data.roundId, taskKey, next)
      return { ...prev, [taskKey]: next }
    })
  }

  if (lanes.length === 0) {
    return (
      <div className="py-16 text-center text-sm text-white/30">
        {t.chat.tasksEmpty}
      </div>
    )
  }

  const progressPct = totalCount > 0 ? (doneCount / totalCount) * 100 : 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-4"
    >
      {/* Progress bar */}
      <div className="rounded-card bg-charcoal-light border border-white/8 p-4">
        <div className="flex items-center justify-between mb-2">
          <p className="text-label uppercase tracking-widest text-white/40">
            {t.actionPlan.title}
          </p>
          <p className="text-xs font-semibold text-volt">
            {t.chat.tasksProgress(doneCount, totalCount)}
          </p>
        </div>
        <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
          <motion.div
            className="h-full bg-volt"
            initial={false}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>
      </div>

      {/* Lanes */}
      <div className="space-y-3">
        {lanes.map(({ personaId, lines }) => {
          const config = PERSONA_CONFIG[personaId]
          const label = t.actionPlan[config.key]
          return (
            <div
              key={personaId}
              className="rounded-card bg-charcoal-light border border-white/8 overflow-hidden"
              style={{ borderLeft: `4px solid ${config.color}` }}
            >
              <div className="px-4 py-3 border-b border-white/6">
                <p
                  className="text-xs font-semibold"
                  style={{ color: config.color }}
                >
                  {label}
                </p>
              </div>

              <ul className="divide-y divide-white/5">
                {lines.map((line, i) => {
                  const taskKey = `${personaId}:${i}`
                  const isDone = !!checked[taskKey]
                  return (
                    <li key={taskKey}>
                      <button
                        type="button"
                        onClick={() => toggle(taskKey)}
                        className="w-full flex items-start gap-3 px-4 py-3 min-h-[44px] text-left hover:bg-white/3 active:bg-white/5 transition-colors"
                      >
                        <motion.span
                          initial={false}
                          animate={{ scale: isDone ? [1, 1.15, 1] : 1 }}
                          transition={{ duration: 0.25 }}
                          className="mt-0.5 w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 border-2 transition-colors"
                          style={{
                            backgroundColor: isDone ? config.color : 'transparent',
                            borderColor: isDone ? config.color : 'rgba(255,255,255,0.2)',
                          }}
                        >
                          {isDone && <Check size={12} strokeWidth={3} className="text-charcoal" />}
                        </motion.span>
                        <span
                          className={`text-sm leading-relaxed flex-1 transition-all ${
                            isDone ? 'text-white/35 line-through' : 'text-white/85'
                          }`}
                        >
                          {line}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          )
        })}
      </div>
    </motion.div>
  )
}
