import { NextRequest, NextResponse } from 'next/server'
import { getUser, isProSubscriber, getCustomWatermark, setCustomWatermark } from '@/lib/supabase-auth'

// Custom watermark — a Pro-only perk (Founder $29 tier). Free users are
// stuck with the default "Analyzed by Christal · Jason · Marshall · memojuice.app"
// which is the growth loop. Pros can swap in their own brand string.

const MAX_LEN = 80

export async function GET() {
  const user = await getUser()
  if (!user) return NextResponse.json({ watermark: null })
  const watermark = await getCustomWatermark(user.id)
  return NextResponse.json({ watermark })
}

export async function POST(req: NextRequest) {
  const user = await getUser()
  if (!user) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }

  const pro = await isProSubscriber(user.id)
  if (!pro) {
    return NextResponse.json({ error: 'pro_required' }, { status: 402 })
  }

  const body = await req.json() as { watermark?: string | null }
  const raw = body.watermark
  // Explicit empty string or null clears back to the default
  const next = raw === null || raw === undefined || raw === ''
    ? null
    : String(raw).trim().slice(0, MAX_LEN)

  await setCustomWatermark(user.id, next)
  return NextResponse.json({ watermark: next })
}
