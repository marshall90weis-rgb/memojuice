import { NextRequest, NextResponse } from 'next/server'
import { createShareLink, getUser } from '@/lib/supabase-auth'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as { projectId?: string }
    const { projectId } = body

    if (!projectId || typeof projectId !== 'string') {
      return NextResponse.json({ error: 'projectId is required' }, { status: 400 })
    }

    const user = await getUser()
    const sessionId = req.cookies.get('mj_session')?.value ?? null

    const shareId = await createShareLink(projectId, user?.id, sessionId)

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? req.nextUrl.origin
    const shareUrl = `${appUrl}/share/${shareId}`

    return NextResponse.json({ shareId, shareUrl })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to create share link'
    console.error('[share] POST error:', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
