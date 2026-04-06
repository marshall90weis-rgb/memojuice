'use client'

const INSIGHTS_KEY = 'memojuice_insights'
const MAX_INSIGHTS = 100

export interface StoredInsight {
  id: string
  memoId: string
  personaId: string
  text: string
  content: Record<string, unknown>
  createdAt: string
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export function saveInsightToStorage(
  personaId: string,
  text: string,
  content: Record<string, unknown>
): StoredInsight {
  const insight: StoredInsight = {
    id: generateId(),
    memoId: generateId(),
    personaId,
    text: text.slice(0, 150),
    content,
    createdAt: new Date().toISOString(),
  }

  const existing = getInsightsFromStorage()
  const updated = [insight, ...existing].slice(0, MAX_INSIGHTS)
  localStorage.setItem(INSIGHTS_KEY, JSON.stringify(updated))

  return insight
}

export function getInsightsFromStorage(): StoredInsight[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(INSIGHTS_KEY)
    return raw ? (JSON.parse(raw) as StoredInsight[]) : []
  } catch {
    return []
  }
}

export function getStatsFromStorage(): { totalMemos: number; totalInsights: number } {
  const insights = getInsightsFromStorage()
  const uniqueMemos = new Set(insights.map((i) => i.memoId)).size
  return { totalMemos: uniqueMemos, totalInsights: insights.length }
}

export function clearStorage(): void {
  localStorage.removeItem(INSIGHTS_KEY)
}
