import { createServerClient } from './supabase'
import type { Database } from './supabase'

type MemoRow = Database['public']['Tables']['memos']['Row']
type InsightRow = Database['public']['Tables']['insights']['Row']
type MemoInsert = Database['public']['Tables']['memos']['Insert']
type InsightInsert = Database['public']['Tables']['insights']['Insert']

export async function saveMemo(transcript: string, personaId: string): Promise<MemoRow> {
  const client = createServerClient()
  const insert: MemoInsert = { transcript, persona_id: personaId }
  const { data, error } = await client
    .from('memos')
    .insert(insert as never)
    .select()
    .single()

  if (error) throw new Error(`Failed to save memo: ${error.message}`)
  return data as MemoRow
}

export async function saveInsight(
  memoId: string,
  personaId: string,
  content: Record<string, unknown>
): Promise<InsightRow> {
  const client = createServerClient()
  const insert: InsightInsert = { memo_id: memoId, persona_id: personaId, content }
  const { data, error } = await client
    .from('insights')
    .insert(insert as never)
    .select()
    .single()

  if (error) throw new Error(`Failed to save insight: ${error.message}`)
  return data as InsightRow
}

export async function getRecentMemos(limit = 10): Promise<MemoRow[]> {
  const client = createServerClient()
  const { data, error } = await client
    .from('memos')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) throw new Error(`Failed to fetch memos: ${error.message}`)
  return (data ?? []) as MemoRow[]
}

export async function getInsights(limit = 20): Promise<InsightRow[]> {
  const client = createServerClient()
  const { data, error } = await client
    .from('insights')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) throw new Error(`Failed to fetch insights: ${error.message}`)
  return (data ?? []) as InsightRow[]
}

export async function getStats(): Promise<{ totalMemos: number; totalInsights: number }> {
  const client = createServerClient()

  const [memosResult, insightsResult] = await Promise.all([
    client.from('memos').select('id', { count: 'exact', head: true }),
    client.from('insights').select('id', { count: 'exact', head: true }),
  ])

  return {
    totalMemos: memosResult.count ?? 0,
    totalInsights: insightsResult.count ?? 0,
  }
}
