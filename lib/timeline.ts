// Server-side storage for the 90-day companion flow.
// Reads / writes project_timelines rows (migration 003).
//
// Policy: timelines are best-effort. Any failure to persist is logged but
// never thrown — the user's conversation should never break because the
// timeline couldn't be saved. Reads return null on failure so callers can
// gracefully hide the timeline UI.

import { createServerClient } from './supabase'
import type { Database } from './supabase'
import type { ArtifactData, TimelineData } from './artifact'

type TimelineRow = Database['public']['Tables']['project_timelines']['Row']
type TimelineInsert = Database['public']['Tables']['project_timelines']['Insert']
type TimelineUpdate = Database['public']['Tables']['project_timelines']['Update']

export interface ProjectTimeline extends TimelineData {
  projectId: string
  currentWeek: number
  healthScore: number
  streakDays: number
  peakStreakDays: number
  lastCheckinAt: Date | null
  lastActivityAt: Date | null
  lastRecapAt: Date | null
  killTriggeredAt: Date | null
  startedAt: Date
}

function rowToTimeline(row: TimelineRow): ProjectTimeline {
  return {
    projectId: row.project_id,
    northStar: row.north_star,
    day90Vision: row.day_90_vision,
    dailyChecklist: row.daily_checklist ?? [],
    month6Revenue: row.month_6_revenue,
    breakEvenCondition: row.break_even_condition,
    killConditions: row.kill_conditions ?? [],
    currentWeek: row.current_week,
    healthScore: row.health_score,
    streakDays: row.streak_days,
    peakStreakDays: row.peak_streak_days ?? row.streak_days,
    lastCheckinAt: row.last_checkin_at ? new Date(row.last_checkin_at) : null,
    lastActivityAt: row.last_activity_at ? new Date(row.last_activity_at) : null,
    lastRecapAt: row.last_recap_at ? new Date(row.last_recap_at) : null,
    killTriggeredAt: row.kill_triggered_at ? new Date(row.kill_triggered_at) : null,
    startedAt: new Date(row.started_at),
  }
}

/**
 * Fetch the timeline for a project. Returns null when the project has no
 * timeline row yet (e.g. conversational analyses that never produced
 * structured output).
 */
export async function getProjectTimeline(projectId: string): Promise<ProjectTimeline | null> {
  try {
    const client = createServerClient()
    const { data, error } = await client
      .from('project_timelines')
      .select('*')
      .eq('project_id', projectId)
      .maybeSingle()

    if (error || !data) return null
    return rowToTimeline(data as TimelineRow)
  } catch {
    return null
  }
}

/**
 * Upsert a timeline from an ArtifactData. Called after an analysis round
 * completes. Overwrites vision / north-star fields on each call so the latest
 * analysis is always reflected. Never overwrites runtime fields (streak,
 * health score, current_week) — those are owned by the activity tracker.
 */
export async function upsertTimelineFromArtifact(
  projectId: string,
  artifact: ArtifactData,
): Promise<ProjectTimeline | null> {
  const tl = artifact.timeline
  if (!tl) return null

  try {
    const client = createServerClient()

    const payload: TimelineInsert = {
      project_id: projectId,
      north_star: tl.northStar,
      day_90_vision: tl.day90Vision,
      daily_checklist: tl.dailyChecklist.length > 0 ? tl.dailyChecklist : null,
      month_6_revenue: tl.month6Revenue,
      break_even_condition: tl.breakEvenCondition,
      kill_conditions: tl.killConditions.length > 0 ? tl.killConditions : null,
      raw_christal: artifact.christal.structured,
      raw_jason: artifact.jason.structured,
      raw_marshall: artifact.marshall.structured,
      last_activity_at: new Date().toISOString(),
    }

    const { data, error } = await client
      .from('project_timelines')
      .upsert(payload as never, { onConflict: 'project_id' })
      .select('*')
      .single()

    if (error || !data) return null
    return rowToTimeline(data as TimelineRow)
  } catch {
    return null
  }
}

/**
 * Mark "activity" on a project (any user action — reply, task check, etc.)
 * and update the streak counter. Streak increments by 1 when the last
 * activity was in a previous calendar day; resets to 1 if more than 1 day
 * elapsed since last activity.
 */
export async function recordTimelineActivity(projectId: string): Promise<void> {
  try {
    const client = createServerClient()
    const { data } = await client
      .from('project_timelines')
      .select('streak_days, peak_streak_days, last_activity_at, started_at')
      .eq('project_id', projectId)
      .maybeSingle()

    const now = new Date()
    let newStreak = 1
    let newWeek = 1
    let prevPeak = 0

    if (data) {
      const row = data as Pick<TimelineRow,
        'streak_days' | 'peak_streak_days' | 'last_activity_at' | 'started_at'>
      const lastActivity = row.last_activity_at ? new Date(row.last_activity_at) : null
      newStreak = computeNewStreak(row.streak_days, lastActivity, now)
      newWeek = computeCurrentWeek(new Date(row.started_at), now)
      prevPeak = row.peak_streak_days ?? 0
    }

    const update: TimelineUpdate = {
      streak_days: newStreak,
      // Peak only increases, never decreases — so milestone badges stay
      // earned even after the user breaks their current streak.
      peak_streak_days: Math.max(prevPeak, newStreak),
      last_activity_at: now.toISOString(),
      current_week: newWeek,
    }

    await client
      .from('project_timelines')
      .update(update as never)
      .eq('project_id', projectId)
  } catch {
    // Non-critical — never throw
  }
}

// ─── Pure helpers (exported for testability) ────────────────────────────────

/**
 * Compute a new streak value given the previous streak and the last activity
 * timestamp. Same calendar day → unchanged. Next calendar day → +1. Gap of
 * 2+ days → reset to 1.
 */
export function computeNewStreak(
  prevStreak: number,
  lastActivity: Date | null,
  now: Date,
): number {
  if (!lastActivity) return 1

  const dayMs = 24 * 60 * 60 * 1000
  const lastDayUTC = Math.floor(lastActivity.getTime() / dayMs)
  const nowDayUTC = Math.floor(now.getTime() / dayMs)
  const diffDays = nowDayUTC - lastDayUTC

  if (diffDays <= 0) return Math.max(prevStreak, 1) // same day, no change
  if (diffDays === 1) return prevStreak + 1
  return 1 // gap too big, reset
}

/**
 * Compute the current week of the 90-day journey (1..13). Week 1 starts on
 * day 0 (startedAt). Capped at 13 — anything beyond is "completed" territory.
 */
export function computeCurrentWeek(startedAt: Date, now: Date): number {
  const dayMs = 24 * 60 * 60 * 1000
  const diffDays = Math.floor((now.getTime() - startedAt.getTime()) / dayMs)
  if (diffDays < 0) return 1
  const week = Math.floor(diffDays / 7) + 1
  return Math.min(13, Math.max(1, week))
}

/**
 * Compute a simple health score (0-100) from recent activity.
 *   · Base 70
 *   · +2 per streak day (capped at +20)
 *   · -5 per day since last activity (0 for today)
 *   · -30 if stale (>7 days inactive)
 *
 * This is deterministic and side-effect free so the UI can preview.
 */
export function computeHealthScore(
  streakDays: number,
  lastActivity: Date | null,
  now: Date = new Date(),
): number {
  const dayMs = 24 * 60 * 60 * 1000
  let score = 70
  score += Math.min(20, streakDays * 2)

  if (!lastActivity) return Math.max(0, Math.min(100, score - 10))

  const daysSince = Math.floor((now.getTime() - lastActivity.getTime()) / dayMs)
  if (daysSince > 7) score -= 30
  else score -= daysSince * 5

  return Math.max(0, Math.min(100, score))
}
