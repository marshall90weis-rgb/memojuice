'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'
import { parseLines, type ActionPlanData } from './ActionPlanCard'
import { getTaskState, setTaskChecked } from '@/lib/task-storage'
import { evaluateNewMilestones, type MilestoneDef } from '@/lib/milestones'
import { getEarnedMilestones, addEarnedMilestone, getTotalDoneAcrossAllProjects } from '@/lib/milestone-storage'
import MilestoneToast from './MilestoneToast'
import NextStepCard from './NextStepCard'

const PERSONA_CONFIG = {
  christal: { color: '#A78BFA', key: 'christal' as const },
  jason:    { color: '#34D399', key: 'jason' as const },
  marshall: { color: '#F59E0B', key: 'marshall' as const },
} as const

type PersonaKey = keyof typeof PERSONA_CONFIG

interface TaskLanesPanelProps {
  projectId: string
  data: ActionPlanData
  onReportBack: () => void
}

export default function TaskLanesPanel({ projectId, data, onReportBack }: TaskLanesPanelProps) {
  const { t } = useLanguage()
  // Hydrate directly from localStorage on mount.
  // Parent passes `key={data.roundId}` so a new round remounts the component.
  const [checked, setChecked] = useState<Record<string, boolean>>(() =>
    getTaskState(projectId, data.roundId)
  )
  const [earnedIds, setEarnedIds] = useState<string[]>(() =>
    getEarnedMilestones(projectId)
  )
  const [toastQueue, setToastQueue] = useState<MilestoneDef[]>([])
  const [currentToast, setCurrentToast] = useState<MilestoneDef | null>(null)
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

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

  // Toast queue consumer — show next toast when current is dismissed
  const showNextToast = useCallback(() => {
    setToastQueue((q) => {
      if (q.length === 0) {
        setCurrentToast(null)
        return q
      }
      const [next, ...rest] = q
      setCurrentToast(next)
      return rest
    })
  }, [])

  // Auto-dismiss current toast after 2.5s
  useEffect(() => {
    if (!currentToast) return
    toastTimer.current = setTimeout(() => {
      setCurrentToast(null)
      // After dismissal, allow the next tick to pick up the next toast
      setTimeout(showNextToast, 200)
    }, 2500)
    return () => { if (toastTimer.current) clearTimeout(toastTimer.current) }
  }, [currentToast, showNextToast])

  // When queue gets items and no current toast is showing, start consuming
  useEffect(() => {
    if (toastQueue.length > 0 && !currentToast) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      showNextToast()
    }
  }, [toastQueue, currentToast, showNextToast])

  function dismissToast() {
    if (toastTimer.current) clearTimeout(toastTimer.current)
    setCurrentToast(null)
    setTimeout(showNextToast, 200)
  }

  function toggle(taskKey: string) {
    setChecked((prev) => {
      const nextChecked = { ...prev, [taskKey]: !prev[taskKey] }
      setTaskChecked(projectId, data.roundId, taskKey, nextChecked[taskKey])

      // Evaluate milestones with the new checked state
      const newMilestones = evaluateNewMilestones({
        checked: nextChecked,
        lanes,
        totalDoneAllProjects: getTotalDoneAcrossAllProjects(),
        earnedIds: new Set(earnedIds),
      })

      if (newMilestones.length > 0) {
        newMilestones.forEach((m) => addEarnedMilestone(projectId, m.id))
        setEarnedIds((prev) => [...prev, ...newMilestones.map((m) => m.id)])
        setToastQueue((q) => [...q, ...newMilestones])
      }

      return nextChecked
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
  const allDone = doneCount > 0 && doneCount === totalCount

  return (
    <div className="relative">
      {/* Milestone toast overlay */}
      <MilestoneToast milestone={currentToast} onDismiss={dismissToast} />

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

        {/* Next step card — appears when all tasks are done */}
        {allDone && (
          <NextStepCard projectId={projectId} onReportBack={onReportBack} />
        )}
      </motion.div>
    </div>
  )
}
