import { NextRequest, NextResponse } from 'next/server'
import { saveEmailLead, getUser } from '@/lib/supabase-auth'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as { email?: string; source?: string }
    const { email, source = 'popup' } = body

    if (!email || typeof email !== 'string') {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 })
    }

    // Basic email format check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: 'Invalid email format' }, { status: 400 })
    }

    // Optionally attach to logged-in user
    const user = await getUser()

    await saveEmailLead(email.toLowerCase().trim(), source, user?.id)

    return NextResponse.json({ ok: true })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to save lead'
    console.error('[leads] POST error:', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
