import { NextRequest, NextResponse } from 'next/server'
import { deleteProject } from '@/lib/chat'

export function generateStaticParams() {
  return []
}

function getSessionId(req: NextRequest): string {
  return req.cookies.get('mj_session')?.value ?? ''
}

// DELETE /api/projects/[id]
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const sessionId = getSessionId(req)
    if (!sessionId) {
      return NextResponse.json({ error: '未授权' }, { status: 401 })
    }
    await deleteProject(id, sessionId)
    return NextResponse.json({ success: true })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : '删除失败' },
      { status: 500 }
    )
  }
}
