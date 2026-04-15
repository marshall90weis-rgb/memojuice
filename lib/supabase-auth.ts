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

// Generate a short, URL-safe slug — 7 chars from [a-z0-9], ~78 billion combos.
// Avoids look-alikes (0/O, 1/l/i) so a user reading the URL aloud is unambiguous.
function generateSlug(): string {
  const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789'
  let s = ''
  for (let i = 0; i < 7; i++) {
    s += alphabet[Math.floor(Math.random() * alphabet.length)]
  }
  return s
}

// Create a share link for a project — returns { shareId, slug }.
// Slug is a short URL-friendly handle used for the pretty /i/{slug} route.
export async function createShareLink(
  projectId: string,
  userId?: string | null,
  sessionId?: string | null
): Promise<{ shareId: string; slug: string }> {
  const client = await createAuthClient()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = client as unknown as any

  // Retry on slug collision up to 3x — at 7 chars from 31 alphabet ~78B combos,
  // collisions are astronomically rare but the retry is essentially free.
  let lastError: unknown = null
  for (let attempt = 0; attempt < 3; attempt++) {
    const slug = generateSlug()
    const { data, error } = await db
      .from('shared_analyses')
      .insert({
        project_id: projectId,
        user_id: userId ?? null,
        session_id: sessionId ?? null,
        slug,
      })
      .select('share_id, slug')
      .single()

    if (!error && data) {
      return {
        shareId: (data as { share_id: string }).share_id,
        slug: (data as { slug: string }).slug,
      }
    }
    lastError = error
    // Postgres unique-violation code 23505 — retry. Anything else, stop trying.
    const code = (error as { code?: string } | null)?.code
    if (code !== '23505') break
  }

  throw new Error(
    `Failed to create share link: ${(lastError as { message?: string } | null)?.message ?? 'unknown'}`,
  )
}

// Fetch a shared analysis by share_id — no auth required
export async function getSharedAnalysis(shareId: string) {
  const client = await createAuthClient()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = client as unknown as any

  const { data: shareData, error: shareError } = await db
    .from('shared_analyses')
    .select('project_id, share_id, slug')
    .eq('share_id', shareId)
    .single()

  if (shareError || !shareData) return null

  return loadProjectBundle(client, shareData as { project_id: string; share_id: string; slug: string | null })
}

// Fetch a shared analysis by slug (short URL) — no auth required
export async function getSharedAnalysisBySlug(slug: string) {
  const client = await createAuthClient()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = client as unknown as any

  const { data: shareData, error: shareError } = await db
    .from('shared_analyses')
    .select('project_id, share_id, slug')
    .eq('slug', slug)
    .single()

  if (shareError || !shareData) return null

  return loadProjectBundle(client, shareData as { project_id: string; share_id: string; slug: string | null })
}

// Shared loader — fetches project + messages for a resolved share row.
// Also resolves the effective watermark: if the share's owner is a Pro user
// with a custom watermark set, that overrides the default attribution.
async function loadProjectBundle(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  client: any,
  shareRow: { project_id: string; share_id: string; slug: string | null },
) {
  const [projectResult, messagesResult] = await Promise.all([
    client.from('projects').select('*').eq('id', shareRow.project_id).single(),
    client
      .from('messages')
      .select('*')
      .eq('project_id', shareRow.project_id)
      .order('created_at', { ascending: true }),
  ])

  if (projectResult.error) return null

  // Project.user_id (if present) is the share's owner — use it to look up a
  // Pro custom watermark. Only apply it for active Pro subscribers so that
  // lapsed Pros revert to the default attribution (growth loop stays intact).
  const ownerId = (projectResult.data as { user_id?: string | null } | null)?.user_id ?? null
  let customWatermark: string | null = null
  if (ownerId) {
    const [watermark, pro] = await Promise.all([
      getCustomWatermark(ownerId),
      isProSubscriber(ownerId),
    ])
    if (pro && watermark) {
      customWatermark = watermark
    }
  }

  return {
    project: projectResult.data,
    messages: messagesResult.data ?? [],
    shareId: shareRow.share_id,
    slug: shareRow.slug,
    customWatermark,
  }
}

// ─── User profile (Pro custom watermark) ───────────────────────────────────
export async function getCustomWatermark(userId: string): Promise<string | null> {
  try {
    const client = await createAuthClient()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = client as unknown as any
    const { data } = await db
      .from('user_profiles')
      .select('custom_watermark')
      .eq('user_id', userId)
      .maybeSingle()
    return (data as { custom_watermark: string | null } | null)?.custom_watermark ?? null
  } catch {
    return null
  }
}

export async function setCustomWatermark(userId: string, watermark: string | null): Promise<void> {
  const client = await createAuthClient()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = client as unknown as any
  await db
    .from('user_profiles')
    .upsert(
      {
        user_id: userId,
        custom_watermark: watermark,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' }
    )
}

// ─── Share events (funnel tracking) ────────────────────────────────────────
type ShareAction = 'view' | 'copy_link' | 'download_card' | 'download_pdf' | 'twitter'

export async function logShareEvent(params: {
  shareId: string
  action: ShareAction
  userId?: string | null
  sessionId?: string | null
  referrer?: string | null
  userAgent?: string | null
}): Promise<void> {
  try {
    const client = await createAuthClient()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = client as unknown as any
    await db.from('share_events').insert({
      share_id: params.shareId,
      action: params.action,
      user_id: params.userId ?? null,
      session_id: params.sessionId ?? null,
      referrer: params.referrer ?? null,
      user_agent: params.userAgent ?? null,
    })
  } catch {
    // Non-critical — never throw from analytics
  }
}
