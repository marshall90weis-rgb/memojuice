import { describe, it, expect } from 'vitest'
import {
  STREAK_MILESTONES,
  getEarnedStreakMilestones,
  getNextStreakMilestone,
  daysUntilNextStreakMilestone,
} from '@/lib/streak-milestones'

describe('getEarnedStreakMilestones', () => {
  it('returns empty array when peak streak is 0', () => {
    expect(getEarnedStreakMilestones(0)).toEqual([])
  })

  it('unlocks first_round at peak 1', () => {
    const earned = getEarnedStreakMilestones(1)
    expect(earned.map((m) => m.id)).toEqual(['first_round'])
  })

  it('unlocks first_round + streak_3 at peak 3', () => {
    const earned = getEarnedStreakMilestones(3)
    expect(earned.map((m) => m.id)).toEqual(['first_round', 'streak_3'])
  })

  it('unlocks all when peak is 90+', () => {
    const earned = getEarnedStreakMilestones(90)
    expect(earned.length).toBe(STREAK_MILESTONES.length)
    expect(earned.map((m) => m.id)).toContain('streak_90')
  })

  it('handles peak above 90 the same as 90', () => {
    expect(getEarnedStreakMilestones(120).length).toBe(STREAK_MILESTONES.length)
  })
})

describe('getNextStreakMilestone', () => {
  it('returns first_round when peak is 0', () => {
    expect(getNextStreakMilestone(0)?.id).toBe('first_round')
  })

  it('returns streak_3 after first_round earned', () => {
    expect(getNextStreakMilestone(1)?.id).toBe('streak_3')
  })

  it('returns streak_7 after streak_3 earned', () => {
    expect(getNextStreakMilestone(3)?.id).toBe('streak_7')
  })

  it('returns null when all earned', () => {
    expect(getNextStreakMilestone(90)).toBeNull()
    expect(getNextStreakMilestone(200)).toBeNull()
  })
})

describe('daysUntilNextStreakMilestone', () => {
  it('returns 1 when streak is 0 and next is first_round', () => {
    // first_round threshold=0 → max(1,0)=1; current=0 → 1-0 = 1
    expect(daysUntilNextStreakMilestone(0, 0)).toBe(1)
  })

  it('returns gap from current streak, not peak', () => {
    // peak=3 (streak_3 earned), current=2 → next is streak_7, 7-2 = 5
    expect(daysUntilNextStreakMilestone(3, 2)).toBe(5)
  })

  it('returns 0 when all milestones earned', () => {
    expect(daysUntilNextStreakMilestone(90, 90)).toBe(0)
  })

  it('clamps to 0 when current already past next threshold', () => {
    // Edge case: peak hasn't caught up to current — shouldn't go negative
    expect(daysUntilNextStreakMilestone(2, 10)).toBe(0)
  })
})
