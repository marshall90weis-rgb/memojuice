import { NextRequest, NextResponse } from 'next/server'
import { getMessages } from '@/lib/chat'

export function generateStaticParams() {
  return []
}

// GET /api/projects/[id]/messages — get messages for a project
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const messages = await getMessages(id)
    return NextResponse.json({ messages })
  } catch (err) {
    console.error('[messages] GET error:', err instanceof Error ? err.message : err)
    return NextResponse.json({ error: '获取消息失败' }, { status: 500 })
  }
}
