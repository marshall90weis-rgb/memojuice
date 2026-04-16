'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, Target, Flame, Calendar, TrendingUp, AlertTriangle, ShieldAlert } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'
import { computeHealthScore } from '@/lib/timeline'
import {
  getEarnedStreakMilestones,
  getNextStreakMilestone,
  daysUntilNextStreakMilestone,
  type StreakMilestoneId,
} from '@/lib/streak-milestones'

export interface TimelineHeaderData {
  projectId: string
  northStar: string | null
  day90Vision: string | null
  dailyChecklist: string[]
  month6Revenue: string | null
  breakEvenCondition: string | null
  killConditions: string[]
  currentWeek: number
  healthScore: number
  streakDays: number
  peakStreakDays?: number
  lastActivityAt: string | Date | null
  killTriggeredAt?: string | Date | null
  startedAt: string | Date
}

interface Props {
  data: TimelineHeaderData | null
  className?: string
}

function dayOfJourney(startedAt: string | Date): number {
  const start = typeof startedAt === 'string' ? new Date(startedAt) : startedAt
  const dayMs = 24 * 60 * 60 * 1000
  const diff = Math.floor((Date.now() - start.getTime()) / dayMs)
  return Math.max(1, Math.min(90, diff + 1))
}

export default function TimelineHeader({ data, className = '' }: Props) {
  const { t } = useLanguage()
  const [expanded, setExpanded] = useState(false)

  if (!data) return null

  const day = dayOfJourney(data.startedAt)
  const progress = (day / 90) * 100

  const lastActivity = data.lastActivityAt
    ? typeof data.lastActivityAt === 'string'
      ? new Date(data.lastActivityAt)
      : data.lastActivityAt
    : null
  const health = computeHealthScore(data.streakDays, lastActivity)

  const peak = data.peakStreakDays ?? data.streakDays
  const earned = getEarnedStreakMilestones(peak)
  const next = getNextStreakMilestone(peak)
  const daysLeft = daysUntilNextStreakMilestone(peak, data.streakDays)

  const killTriggered = !!data.killTriggeredAt

  const hasAnyDetail =
    data.day90Vision || data.northStar || data.month6Revenue ||
    data.breakEvenCondition || data.dailyChecklist.length > 0 ||
    data.killConditions.length > 0 || earned.length > 0 || killTriggered

  return (
    <div className={`border-b border-white/8 bg-charcoal-dark/40 ${className}`}>
      {/* Kill-signal warning banner */}
      {killTriggered && (
        <div className="flex items-center gap-2.5 px-4 py-2 bg-red-500/10 border-b border-red-400/20">
          <ShieldAlert size={14} className="text-red-400 flex-shrink-0" />
          <span className="text-xs font-semibold text-red-300">{t.killSignal.banner}</span>
        </div>
      )}

      {/* Compact row — day counter, progress bar, streak, badge chips */}
      <button
        type="button"
        onClick={() => hasAnyDetail && setExpanded((v) => !v)}
        className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-white/3 transition-colors"
        aria-expanded={expanded}
        aria-label={expanded ? t.timeline.collapse : t.timeline.expand}
      >
        {/* Day counter */}
        <div className="flex flex-col min-w-[58px]">
          <span className="text-[10px] font-bold uppercase tracking-widest text-white/40 leading-none">
            {t.timeline.weekOf(data.currentWeek)}
          </span>
          <span className="text-sm font-extrabold text-white leading-tight mt-0.5">
            {t.timeline.dayOf(day)}
          </span>
        </div>

        {/* Progress bar */}
        <div className="flex-1 min-w-0">
          <div className="h-2 rounded-full bg-white/8 overflow-hidden relative">
            <motion.div
              className="h-full bg-gradient-to-r from-volt to-volt-muted rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            />
            <motion.div
              className="absolute top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-volt ring-2 ring-charcoal shadow-volt"
              initial={{ left: 0 }}
              animate={{ left: `calc(${progress}% - 5px)` }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>
          {/* Streak + health + inline badge chips */}
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            <span className="text-[11px] font-semibold text-white/70 flex items-center gap-1">
              {data.streakDays > 0 ? (
                <>
                  <Flame size={11} className="text-amber-400" />
                  {t.timeline.streak(data.streakDays)}
                </>
              ) : (
                t.timeline.noStreak
              )}
            </span>
            <span className="text-[11px] text-white/40">·</span>
            <span className="text-[11px] text-white/50">{t.timeline.health(health)}</span>
            {earned.length > 0 && (
              <>
                <span className="text-[11px] text-white/40">·</span>
                <span className="flex items-center gap-0.5">
                  {earned.slice(-3).map((m) => (
                    <span key={m.id} className="text-[12px] leading-none" title={t.streakBadges.labels[m.id as StreakMilestoneId]}>
                      {m.emoji}
                    </span>
                  ))}
                  {earned.length > 3 && (
                    <span className="text-[10px] text-white/40">+{earned.length - 3}</span>
                  )}
                </span>
              </>
            )}
          </div>
        </div>

        {hasAnyDetail && (
          <motion.div
            animate={{ rotate: expanded ? 180 : 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="flex-shrink-0"
          >
            <ChevronDown size={16} className="text-white/40" />
          </motion.div>
        )}
      </button>

      {/* Expanded detail panel */}
      <AnimatePresence initial={false}>
        {expanded && hasAnyDetail && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 pt-1 space-y-3">
              {/* Kill-signal detail (expanded) */}
              {killTriggered && (
                <div className="rounded-lg bg-red-500/8 border border-red-400/20 px-3 py-2.5">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-red-300/80 mb-1 flex items-center gap-1.5">
                    <ShieldAlert size={10} />
                    {t.killSignal.banner}
                  </p>
                  <p className="text-xs text-white/60 leading-relaxed">{t.killSignal.detail}</p>
                </div>
              )}

              {/* Milestone badges (full set) */}
              {earned.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-white/40 mb-1.5">
                    {t.streakBadges.sectionTitle}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {earned.map((m) => (
                      <span
                        key={m.id}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/6 border border-white/10 text-[11px]"
                      >
                        <span className="text-[13px] leading-none">{m.emoji}</span>
                        <span className="text-white/70 font-medium">{t.streakBadges.labels[m.id as StreakMilestoneId]}</span>
                      </span>
                    ))}
                  </div>
                  {next && daysLeft > 0 && (
                    <p className="text-[10px] text-white/35 mt-1.5">
                      {t.streakBadges.nextHint(daysLeft, t.streakBadges.labels[next.id as StreakMilestoneId])}
                    </p>
                  )}
                </div>
              )}

              {data.day90Vision && (
                <DetailRow
                  icon={<Target size={14} className="text-volt" />}
                  label={t.timeline.day90Vision}
                  value={data.day90Vision}
                />
              )}
              {data.northStar && (
                <DetailRow
                  icon={<div className="text-[14px] leading-none">⭐</div>}
                  label={t.timeline.northStar}
                  value={data.northStar}
                  accentColor="#F59E0B"
                />
              )}
              {(data.month6Revenue || data.breakEvenCondition) && (
                <div className="grid grid-cols-2 gap-2">
                  {data.month6Revenue && (
                    <StatCard
                      icon={<TrendingUp size={12} className="text-emerald-400" />}
                      label={t.timeline.month6Revenue}
                      value={data.month6Revenue}
                    />
                  )}
                  {data.breakEvenCondition && (
                    <StatCard
                      icon={<Calendar size={12} className="text-emerald-400" />}
                      label={t.timeline.breakEven}
                      value={data.breakEvenCondition}
                    />
                  )}
                </div>
              )}
              {data.dailyChecklist.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-white/40 mb-1.5">
                    {t.timeline.dailyChecklist}
                  </p>
                  <ul className="space-y-1">
                    {data.dailyChecklist.slice(0, 4).map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-white/75">
                        <span className="text-purple-300 mt-0.5">·</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {data.killConditions.length > 0 && (
                <div className="rounded-lg bg-red-500/5 border border-red-400/15 px-3 py-2">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-red-300/80 mb-1 flex items-center gap-1.5">
                    <AlertTriangle size={10} />
                    {t.timeline.killConditions}
                  </p>
                  <ul className="space-y-1">
                    {data.killConditions.map((item, i) => (
                      <li key={i} className="text-xs text-white/70">
                        · {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Small sub-components ──────────────────────────────────────────────────

function DetailRow({
  icon,
  label,
  value,
  accentColor,
}: {
  icon: React.ReactNode
  label: string
  value: string
  accentColor?: string
}) {
  return (
    <div className="flex gap-2.5">
      <div
        className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
        style={{ background: accentColor ? `${accentColor}1A` : 'rgba(206,250,5,0.1)' }}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-widest text-white/40 leading-tight">
          {label}
        </p>
        <p className="text-sm font-semibold text-white leading-snug mt-0.5">{value}</p>
      </div>
    </div>
  )
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="rounded-lg bg-white/4 border border-white/8 px-3 py-2">
      <div className="flex items-center gap-1.5 mb-0.5">
        {icon}
        <span className="text-[9px] font-bold uppercase tracking-widest text-white/40">
          {label}
        </span>
      </div>
      <p className="text-xs font-bold text-white truncate">{value}</p>
    </div>
  )
}
