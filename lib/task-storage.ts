'use client'

// P0 localStorage-only task checkbox state.
// Shape: { [projectId]: { [roundId]: { [taskKey]: boolean } } }
// taskKey = `${personaId}:${lineIndex}` — stable as long as parseLines output is stable.

const TASKS_KEY = 'memojuice_tasks_v1'

type TasksRoot = Record<string, Record<string, Record<string, boolean>>>

function readRoot(): TasksRoot {
  if (typeof window === 'undefined') return {}
  try {
    const raw = localStorage.getItem(TASKS_KEY)
    return raw ? (JSON.parse(raw) as TasksRoot) : {}
  } catch {
    return {}
  }
}

function writeRoot(root: TasksRoot): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(TASKS_KEY, JSON.stringify(root))
  } catch {
    // Silently ignore quota errors
  }
}

export function getTaskState(projectId: string, roundId: string): Record<string, boolean> {
  const root = readRoot()
  return root[projectId]?.[roundId] ?? {}
}

export function setTaskChecked(
  projectId: string,
  roundId: string,
  taskKey: string,
  checked: boolean
): void {
  const root = readRoot()
  if (!root[projectId]) root[projectId] = {}
  if (!root[projectId][roundId]) root[projectId][roundId] = {}
  if (checked) {
    root[projectId][roundId][taskKey] = true
  } else {
    delete root[projectId][roundId][taskKey]
  }
  writeRoot(root)
}

export function getProjectTaskStats(projectId: string): { total: number; done: number } {
  const root = readRoot()
  const rounds = root[projectId]
  if (!rounds) return { total: 0, done: 0 }
  let done = 0
  for (const r of Object.values(rounds)) {
    for (const v of Object.values(r)) if (v) done++
  }
  // `total` is unknown without the original plan — callers compute it from the parsed plan.
  return { total: 0, done }
}
