// Streak milestones — pure functions only.
//
// Purpose: gamify the 90-day journey by awarding badges for sustained
// activity. Badges are derived from the project's `peak_streak_days` value
// (managed in lib/timeline.ts), so once earned they persist forever — even
// if the user lets their streak drop later. The TimelineHeader renders the
// earned set, and `getNextStreakMilestone` lets the UI tease the next target.
//
// Why no DB table?
//   The full set of milestones lives entirely in code and is derived from
//   one number (peak streak). There's nothing to write. The only DB column
//   that matters is `peak_streak_days`, added in migration 004.
//
// Naming: this file is `streak-milestones` (not just `milestones`) because
// `lib/milestones.ts` already exists for *task-completion* milestones — a
// different concept (per-round badges from finishing all action items).

export type StreakMilestoneId =
  | 'first_round'
  | 'streak_3'
  | 'streak_7'
  | 'streak_14'
  | 'streak_30'
  | 'streak_60'
  | 'streak_90'

export interface StreakMilestone {
  id: StreakMilestoneId
  /** Threshold expressed in peak streak days. `0` is a special "any activity" sentinel. */
  threshold: number
  /** Single emoji shown inside the badge chip. Picked for cross-platform reliability. */
  emoji: string
}

// Ordered low → high; iteration order matters (callers rely on it).
export const STREAK_MILESTONES: ReadonlyArray<StreakMilestone> = [
  { id: 'first_round', threshold: 0,  emoji: '🌱' },
  { id: 'streak_3',    threshold: 3,  emoji: '🔥' },
  { id: 'streak_7',    threshold: 7,  emoji: '⚡' },
  { id: 'streak_14',   threshold: 14, emoji: '🚀' },
  { id: 'streak_30',   threshold: 30, emoji: '💎' },
  { id: 'streak_60',   threshold: 60, emoji: '👑' },
  { id: 'streak_90',   threshold: 90, emoji: '🏆' },
]

/**
 * Return the milestones the project has earned, given its peak streak.
 * `first_round` (threshold 0) unlocks as soon as peak ≥ 1, so a fresh
 * project with zero activity sees no badges.
 */
export function getEarnedStreakMilestones(peakStreakDays: number): StreakMilestone[] {
  if (peakStreakDays < 1) return []
  return STREAK_MILESTONES.filter((m) => peakStreakDays >= Math.max(1, m.threshold))
}

/**
 * Return the next milestone the user is working towards, or `null` if all
 * milestones have already been earned.
 */
export function getNextStreakMilestone(peakStreakDays: number): StreakMilestone | null {
  return STREAK_MILESTONES.find((m) => peakStreakDays < Math.max(1, m.threshold)) ?? null
}

/**
 * Days remaining until the next milestone unlocks, computed from the
 * *current* streak (not the peak). Returns 0 when nothing remains.
 */
export function daysUntilNextStreakMilestone(
  peakStreakDays: number,
  currentStreakDays: number,
): number {
  const next = getNextStreakMilestone(peakStreakDays)
  if (!next) return 0
  return Math.max(0, Math.max(1, next.threshold) - currentStreakDays)
}
