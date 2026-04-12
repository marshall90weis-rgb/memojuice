import type { Lang } from './i18n'

export interface MilestoneDef {
  id: string
  type: 'starter' | 'persona' | 'round' | 'cumulative'
  personaId?: 'christal' | 'jason' | 'marshall'
  color: string
  threshold?: number // for cumulative type
}

export const MILESTONES: MilestoneDef[] = [
  { id: 'first_task', type: 'starter', color: '#CEFA05' },
  { id: 'christal_done', type: 'persona', personaId: 'christal', color: '#A78BFA' },
  { id: 'jason_done', type: 'persona', personaId: 'jason', color: '#34D399' },
  { id: 'marshall_done', type: 'persona', personaId: 'marshall', color: '#F59E0B' },
  { id: 'first_round', type: 'round', color: '#CEFA05' },
  { id: 'tasks_10', type: 'cumulative', color: '#CEFA05', threshold: 10 },
  { id: 'tasks_25', type: 'cumulative', color: '#CEFA05', threshold: 25 },
  { id: 'tasks_50', type: 'cumulative', color: '#CEFA05', threshold: 50 },
]

const MILESTONE_TEXT: Record<string, { zh: { title: string; subtitle: string }; en: { title: string; subtitle: string } }> = {
  first_task:     { zh: { title: '起步！', subtitle: '行动才是第一竞争力' }, en: { title: 'First Step!', subtitle: 'Action beats everything' } },
  christal_done:  { zh: { title: 'Christal 认可', subtitle: '执行力勋章解锁' }, en: { title: 'Christal Approved', subtitle: 'Execution badge unlocked' } },
  jason_done:     { zh: { title: 'Jason 认可', subtitle: '市场行动勋章解锁' }, en: { title: 'Jason Approved', subtitle: 'Market action badge unlocked' } },
  marshall_done:  { zh: { title: 'Marshall 认可', subtitle: '第一原则勋章解锁' }, en: { title: 'Marshall Approved', subtitle: 'First principles badge unlocked' } },
  first_round:    { zh: { title: '本轮全垒打！', subtitle: '合伙人对你刮目相看' }, en: { title: 'Grand Slam!', subtitle: 'Your partners are impressed' } },
  tasks_10:       { zh: { title: '行动达人', subtitle: '已完成 10 个任务' }, en: { title: 'Action Hero', subtitle: '10 tasks completed' } },
  tasks_25:       { zh: { title: '副业老兵', subtitle: '持续行动 25 次' }, en: { title: 'Side Hustle Veteran', subtitle: '25 tasks completed' } },
  tasks_50:       { zh: { title: '连续创赛者', subtitle: '半百任务完成' }, en: { title: 'Serial Builder', subtitle: '50 tasks completed' } },
}

export function getMilestoneText(id: string, lang: Lang): { title: string; subtitle: string } {
  return MILESTONE_TEXT[id]?.[lang] ?? { title: id, subtitle: '' }
}

interface EvalParams {
  checked: Record<string, boolean>
  lanes: { personaId: string; lines: string[] }[]
  totalDoneAllProjects: number
  earnedIds: Set<string>
}

export function evaluateNewMilestones({ checked, lanes, totalDoneAllProjects, earnedIds }: EvalParams): MilestoneDef[] {
  const newly: MilestoneDef[] = []
  const doneCount = Object.values(checked).filter(Boolean).length
  const totalCount = lanes.reduce((n, l) => n + l.lines.length, 0)

  for (const m of MILESTONES) {
    if (earnedIds.has(m.id)) continue

    if (m.type === 'starter' && doneCount >= 1) {
      newly.push(m)
    }

    if (m.type === 'persona' && m.personaId) {
      const lane = lanes.find((l) => l.personaId === m.personaId)
      if (lane && lane.lines.length > 0) {
        const laneDone = lane.lines.every((_, i) => checked[`${m.personaId}:${i}`])
        if (laneDone) newly.push(m)
      }
    }

    if (m.type === 'round' && totalCount > 0 && doneCount === totalCount) {
      newly.push(m)
    }

    if (m.type === 'cumulative' && m.threshold && totalDoneAllProjects >= m.threshold) {
      newly.push(m)
    }
  }

  return newly
}
