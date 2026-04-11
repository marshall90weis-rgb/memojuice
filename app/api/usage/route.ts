import { NextResponse } from 'next/server'
import { getUser, getAnalysisCount, isProSubscriber } from '@/lib/supabase-auth'
import { FREE_TIER_LIMIT } from '@/lib/stripe'
import { cookies } from 'next/headers'

function getSessionId(): string {
  const store = cookies()
  return (store as unknown as { get: (k: string) => { value: string } | undefined }).get('mj_session_id')?.value ?? 'anon'
}

export async function GET() {
  const user = await getUser()
  const sessionId = user ? null : getSessionId()

  const [used, isPro] = await Promise.all([
    getAnalysisCount(user?.id, sessionId ?? undefined),
    user ? isProSubscriber(user.id) : Promise.resolve(false),
  ])

  return NextResponse.json({
    used,
    limit: FREE_TIER_LIMIT,
    isPro,
  })
}
