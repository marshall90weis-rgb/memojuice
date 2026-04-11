import { createServerClient } from './supabase'
import type { Database } from './supabase'

type ProjectRow = Database['public']['Tables']['projects']['Row']
type ProjectInsert = Database['public']['Tables']['projects']['Insert']
type MessageRow = Database['public']['Tables']['messages']['Row']
type MessageInsert = Database['public']['Tables']['messages']['Insert']

// ── Projects ────────────────────────────────────────────────────────────────

export async function createProject(sessionId: string, title: string, userId?: string | null): Promise<ProjectRow> {
  const client = createServerClient()
  const insert: ProjectInsert = { session_id: sessionId, title }
  if (userId) {
    (insert as Record<string, unknown>).user_id = userId
  }
  const { data, error } = await client
    .from('projects')
    .insert(insert as never)
    .select()
    .single()
  if (error) throw new Error(`Failed to create project: ${error.message}`)
  return data as ProjectRow
}

export async function getProjects(sessionId: string): Promise<ProjectRow[]> {
  const client = createServerClient()
  const { data, error } = await client
    .from('projects')
    .select('*')
    .eq('session_id', sessionId)
    .order('updated_at', { ascending: false })
  if (error) throw new Error(`Failed to get projects: ${error.message}`)
  return (data ?? []) as ProjectRow[]
}

export async function getProjectsByUser(userId: string): Promise<ProjectRow[]> {
  const client = createServerClient()
  const { data, error } = await client
    .from('projects')
    .select('*')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false })
  if (error) throw new Error(`Failed to get projects by user: ${error.message}`)
  return (data ?? []) as ProjectRow[]
}

export async function getProject(id: string): Promise<ProjectRow | null> {
  const client = createServerClient()
  const { data, error } = await client
    .from('projects')
    .select('*')
    .eq('id', id)
    .single()
  if (error) return null
  return data as ProjectRow
}

export async function touchProject(id: string): Promise<void> {
  const client = createServerClient()
  await client
    .from('projects')
    .update({ updated_at: new Date().toISOString() } as never)
    .eq('id', id)
}

// ── Messages ────────────────────────────────────────────────────────────────

export async function addMessage(
  projectId: string,
  role: string,
  content: string,
  replyTo?: string
): Promise<MessageRow> {
  const client = createServerClient()
  const insert: MessageInsert = {
    project_id: projectId,
    role,
    content,
    ...(replyTo ? { reply_to: replyTo } : {}),
  }
  const { data, error } = await client
    .from('messages')
    .insert(insert as never)
    .select()
    .single()
  if (error) throw new Error(`Failed to add message: ${error.message}`)
  return data as MessageRow
}

export async function getMessages(projectId: string): Promise<MessageRow[]> {
  const client = createServerClient()
  const { data, error } = await client
    .from('messages')
    .select('*')
    .eq('project_id', projectId)
    .order('created_at', { ascending: true })
  if (error) throw new Error(`Failed to get messages: ${error.message}`)
  return (data ?? []) as MessageRow[]
}

export async function getMessage(id: string): Promise<MessageRow | null> {
  const client = createServerClient()
  const { data, error } = await client
    .from('messages')
    .select('*')
    .eq('id', id)
    .single()
  if (error) return null
  return data as MessageRow
}

export async function getRecentMessages(projectId: string, limit = 10): Promise<MessageRow[]> {
  const client = createServerClient()
  const { data, error } = await client
    .from('messages')
    .select('*')
    .eq('project_id', projectId)
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) return []
  return ((data ?? []) as MessageRow[]).reverse()
}

export async function deleteProject(id: string, sessionId: string): Promise<void> {
  const client = createServerClient()
  const { error } = await client
    .from('projects')
    .delete()
    .eq('id', id)
    .eq('session_id', sessionId)
  if (error) throw new Error(`Failed to delete project: ${error.message}`)
}
