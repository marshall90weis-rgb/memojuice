import { describe, it, expect } from 'vitest'
import {
  computeNewStreak,
  computeCurrentWeek,
  computeHealthScore,
} from '@/lib/timeline'

describe('computeNewStreak', () => {
  it('starts at 1 when there is no prior activity', () => {
    expect(computeNewStreak(0, null, new Date())).toBe(1)
  })

  it('stays unchanged for same-day activity', () => {
    const base = new Date('2026-04-15T10:00:00Z')
    const laterSameDay = new Date('2026-04-15T22:00:00Z')
    expect(computeNewStreak(5, base, laterSameDay)).toBe(5)
  })

  it('increments by 1 on the next calendar day', () => {
    const yesterday = new Date('2026-04-14T23:00:00Z')
    const today = new Date('2026-04-15T01:00:00Z')
    expect(computeNewStreak(5, yesterday, today)).toBe(6)
  })

  it('resets to 1 when gap is 2+ days', () => {
    const threeDaysAgo = new Date('2026-04-12T10:00:00Z')
    const today = new Date('2026-04-15T10:00:00Z')
    expect(computeNewStreak(10, threeDaysAgo, today)).toBe(1)
  })

  it('treats same-day even when prev streak is 0', () => {
    // User's first-ever activity but same-day → still 1
    const now = new Date('2026-04-15T10:00:00Z')
    expect(computeNewStreak(0, now, now)).toBe(1)
  })
})

describe('computeCurrentWeek', () => {
  it('week 1 on start day', () => {
    const start = new Date('2026-04-15T10:00:00Z')
    expect(computeCurrentWeek(start, start)).toBe(1)
  })

  it('week 1 through day 6', () => {
    const start = new Date('2026-04-15T00:00:00Z')
    const day6 = new Date('2026-04-21T00:00:00Z') // exactly 6 days later
    expect(computeCurrentWeek(start, day6)).toBe(1)
  })

  it('week 2 on day 7', () => {
    const start = new Date('2026-04-15T00:00:00Z')
    const day7 = new Date('2026-04-22T00:00:00Z')
    expect(computeCurrentWeek(start, day7)).toBe(2)
  })

  it('caps at week 13', () => {
    const start = new Date('2026-01-01T00:00:00Z')
    const farFuture = new Date('2027-01-01T00:00:00Z')
    expect(computeCurrentWeek(start, farFuture)).toBe(13)
  })

  it('returns 1 for pre-start timestamps (defensive)', () => {
    const start = new Date('2026-04-15T00:00:00Z')
    const before = new Date('2026-04-01T00:00:00Z')
    expect(computeCurrentWeek(start, before)).toBe(1)
  })
})

describe('computeHealthScore', () => {
  it('starts at 60 with no activity (base 70 - 10 penalty)', () => {
    expect(computeHealthScore(0, null)).toBe(60)
  })

  it('peaks near 90 with a strong streak and same-day activity', () => {
    const now = new Date('2026-04-15T10:00:00Z')
    // streak 10 → +20, daysSince 0 → 0 penalty → 70 + 20 = 90
    expect(computeHealthScore(10, now, now)).toBe(90)
  })

  it('drops by 5 per day since last activity', () => {
    const now = new Date('2026-04-15T00:00:00Z')
    const twoDaysAgo = new Date('2026-04-13T00:00:00Z')
    // streak 3 → +6, 2 days → -10 → 70+6-10 = 66
    expect(computeHealthScore(3, twoDaysAgo, now)).toBe(66)
  })

  it('hard drops by 30 when stale > 7 days', () => {
    const now = new Date('2026-04-15T00:00:00Z')
    const tenDaysAgo = new Date('2026-04-05T00:00:00Z')
    // streak 0 → +0, stale → -30 → 70-30 = 40
    expect(computeHealthScore(0, tenDaysAgo, now)).toBe(40)
  })

  it('clamps to 0..100', () => {
    const now = new Date('2026-04-15T00:00:00Z')
    const ancientGap = new Date('2026-01-01T00:00:00Z')
    // Should not go below 0
    expect(computeHealthScore(0, ancientGap, now)).toBeGreaterThanOrEqual(0)

    // Huge streak shouldn't push past 100
    expect(computeHealthScore(1000, now, now)).toBeLessThanOrEqual(100)
  })
})
