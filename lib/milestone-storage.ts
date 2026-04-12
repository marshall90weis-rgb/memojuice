'use client'

const MILESTONES_KEY = 'memojuice_milestones_v1'
const TASKS_KEY = 'memojuice_tasks_v1'

type MilestonesRoot = Record<string, string[]>

function readRoot(): MilestonesRoot {
  if (typeof window === 'undefined') return {}
  try {
    const raw = localStorage.getItem(MILESTONES_KEY)
    return raw ? (JSON.parse(raw) as MilestonesRoot) : {}
  } catch {
    return {}
  }
}

function writeRoot(root: MilestonesRoot): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(MILESTONES_KEY, JSON.stringify(root))
  } catch {
    // Silently ignore quota errors
  }
}

export function getEarnedMilestones(projectId: string): string[] {
  return readRoot()[projectId] ?? []
}

export function addEarnedMilestone(projectId: string, milestoneId: string): void {
  const root = readRoot()
  if (!root[projectId]) root[projectId] = []
  if (!root[projectId].includes(milestoneId)) {
    root[projectId].push(milestoneId)
  }
  writeRoot(root)
}

/** Count all checked tasks across all projects and rounds. */
export function getTotalDoneAcrossAllProjects(): number {
  if (typeof window === 'undefined') return 0
  try {
    const raw = localStorage.getItem(TASKS_KEY)
    if (!raw) return 0
    const tree = JSON.parse(raw) as Record<string, Record<string, Record<string, boolean>>>
    let count = 0
    for (const project of Object.values(tree)) {
      for (const round of Object.values(project)) {
        for (const v of Object.values(round)) {
          if (v) count++
        }
      }
    }
    return count
  } catch {
    return 0
  }
}
