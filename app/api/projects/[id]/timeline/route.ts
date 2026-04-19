import { NextRequest, NextResponse } from 'next/server'
import { getProjectTimeline } from '@/lib/timeline'

export function generateStaticParams() {
  return []
}

// GET /api/projects/[id]/timeline
// Returns the 90-day companion timeline for a project, or { timeline: null }
// if the project has no structured analysis yet (e.g. conversational-only
// rounds before the extraction hook was enabled).
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    const timeline = await getProjectTimeline(id)
    return NextResponse.json({ timeline })
  } catch (err) {
    console.error('[timeline] GET error:', err instanceof Error ? err.message : err)
    return NextResponse.json({ timeline: null }, { status: 200 })
  }
}
