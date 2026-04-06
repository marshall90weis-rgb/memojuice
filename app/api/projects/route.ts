import { NextRequest, NextResponse } from 'next/server'
import { getProjects } from '@/lib/chat'

function getSessionId(req: NextRequest): string {
  return req.cookies.get('mj_session')?.value ?? ''
}

// GET /api/projects — list projects for current session
export async function GET(req: NextRequest) {
  try {
    const sessionId = getSessionId(req)
    if (!sessionId) {
      return NextResponse.json({ projects: [] })
    }
    const projects = await getProjects(sessionId)
    return NextResponse.json({ projects })
  } catch (err) {
    console.error('[projects] GET error:', err instanceof Error ? err.message : err)
    return NextResponse.json({ error: '获取项目列表失败' }, { status: 500 })
  }
}
