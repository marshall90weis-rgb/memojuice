import { createServerClient as createSSRClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { createClient } from '@supabase/supabase-js'
import type { Database } from './supabase'

// Auth client with full cookie management for session refresh
export async function createAuthClient() {
  const cookieStore = await cookies()

  return createSSRClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // Ignore — called from Server Component where setting is not possible
          }
        },
      },
    }
  )
}

// Service role client — bypasses RLS, use only in server-side webhook handlers
export function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !serviceKey) {
    throw new Error('Missing Supabase service role environment variables')
  }

  return createClient<Database>(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}

// Returns the authenticated user or null
export async function getUser() {
  try {
    const client = await createAuthClient()
    const { data: { user }, error } = await client.auth.getUser()
    if (error || !user) return null
    return user
  } catch {
    return null
  }
}

// Check if a user has an active Pro subscription
export async function isProSubscriber(userId: string): Promise<boolean> {
  try {
    const client = await createAuthClient()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = client as unknown as any
    const { data, error } = await db
      .from('subscriptions')
      .select('status')
      .eq('user_id', userId)
      .eq('status', 'active')
      .maybeSingle()

    if (error || !data) return false
    return (data as { status: string }).status === 'active'
  } catch {
    return false
  }
}

// Get analysis count for the current calendar month
export async function getAnalysisCount(
  userId?: string | null,
  sessionId?: string | null
): Promise<number> {
  try {
    const client = await createAuthClient()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = client as unknown as any
    const monthStart = new Date()
    monthStart.setDate(1)
    monthStart.setHours(0, 0, 0, 0)

    let query = db
      .from('usage_counts')
      .select('count')
      .gte('created_at', monthStart.toISOString())

    if (userId) {
      query = query.eq('user_id', userId)
    } else if (sessionId) {
      query = query.eq('session_id', sessionId)
    } else {
      return 0
    }

    const { data, error } = await query.maybeSingle()
    if (error || !data) return 0
    return (data as { count: number }).count ?? 0
  } catch {
    return 0
  }
}

// Increment or create analysis count record for the current month
export async function incrementAnalysisCount(
  userId?: string | null,
  sessionId?: string | null
): Promise<void> {
  try {
    const client = await createAuthClient()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = client as unknown as any
    const now = new Date()
    const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`

    if (userId) {
      await db.rpc('increment_usage_count', { p_user_id: userId, p_month_key: monthKey })
    } else if (sessionId) {
      await db.rpc('increment_usage_count_session', {
        p_session_id: sessionId,
        p_month_key: monthKey,
      })
    }
  } catch {
    // Non-critical — don't throw
  }
}

// Save an email lead for marketing
export async function saveEmailLead(
  email: string,
  source: string,
  userId?: string | null
): Promise<void> {
  const client = await createAuthClient()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = client as unknown as any
  await db
    .from('email_leads')
    .upsert(
      { email, source, user_id: userId ?? null, created_at: new Date().toISOString() },
      { onConflict: 'email' }
    )
}

// Create a share link for a project — returns share_id
export async function createShareLink(
  projectId: string,
  userId?: string | null,
  sessionId?: string | null
): Promise<string> {
  const client = await createAuthClient()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = client as unknown as any
  const { data, error } = await db
    .from('shared_analyses')
    .insert({
      project_id: projectId,
      user_id: userId ?? null,
      session_id: sessionId ?? null,
    })
    .select('share_id')
    .single()

  if (error || !data) {
    throw new Error(`Failed to create share link: ${error?.message ?? 'unknown'}`)
  }

  return (data as { share_id: string }).share_id
}

// Fetch a shared analysis by share_id — no auth required
export async function getSharedAnalysis(shareId: string) {
  const client = await createAuthClient()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = client as unknown as any

  const { data: shareData, error: shareError } = await db
    .from('shared_analyses')
    .select('project_id')
    .eq('share_id', shareId)
    .single()

  if (shareError || !shareData) return null

  const projectId = (shareData as { project_id: string }).project_id

  const [projectResult, messagesResult] = await Promise.all([
    client.from('projects').select('*').eq('id', projectId).single(),
    client
      .from('messages')
      .select('*')
      .eq('project_id', projectId)
      .order('created_at', { ascending: true }),
  ])

  if (projectResult.error) return null

  return {
    project: projectResult.data,
    messages: messagesResult.data ?? [],
  }
}
