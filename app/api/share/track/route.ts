import { NextRequest, NextResponse } from 'next/server'
import { getUser, logShareEvent } from '@/lib/supabase-auth'

// Share funnel telemetry — called by ShareModal and ShareActionsBar whenever a
// visitor takes a share action. Fire-and-forget; never throws back to the
// client. The server computes shared_artifacts / DAU from the resulting rows.

type TrackAction = 'view' | 'copy_link' | 'download_card' | 'download_pdf' | 'twitter'

const VALID_ACTIONS: readonly TrackAction[] = [
  'view',
  'copy_link',
  'download_card',
  'download_pdf',
  'twitter',
]

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as { shareId?: string; action?: string }
    const { shareId, action } = body

    if (!shareId || typeof shareId !== 'string') {
      return NextResponse.json({ error: 'shareId is required' }, { status: 400 })
    }
    if (!action || !VALID_ACTIONS.includes(action as TrackAction)) {
      return NextResponse.json({ error: 'invalid action' }, { status: 400 })
    }

    const user = await getUser()
    const sessionId = req.cookies.get('mj_session')?.value ?? null
    const referrer = req.headers.get('referer')
    const userAgent = req.headers.get('user-agent')

    await logShareEvent({
      shareId,
      action: action as TrackAction,
      userId: user?.id ?? null,
      sessionId,
      referrer,
      userAgent,
    })

    return NextResponse.json({ ok: true })
  } catch {
    // Analytics must never block the user — swallow.
    return NextResponse.json({ ok: false }, { status: 200 })
  }
}
