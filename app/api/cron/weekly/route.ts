import { NextRequest, NextResponse } from 'next/server'
import { processWeeklyRecaps } from '@/lib/cron-recap'

// GET /api/cron/weekly — Vercel Cron (every Monday 09:00 UTC)
//
// Generates per-project weekly recaps (persona-voiced) and checks kill
// conditions via a single DeepSeek call per active project. Results are
// written to project_checkins + project_timelines.
//
// Auth: Vercel sends `Authorization: Bearer <CRON_SECRET>` on cron
// invocations. We verify it here so that arbitrary callers can't trigger
// expensive LLM work.
export async function GET(req: NextRequest) {
  const expected = process.env.CRON_SECRET
  if (!expected) {
    return NextResponse.json({ error: 'CRON_SECRET not configured' }, { status: 500 })
  }

  const authHeader = req.headers.get('authorization')
  if (authHeader !== `Bearer ${expected}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const result = await processWeeklyRecaps()

  return NextResponse.json({
    ok: true,
    ...result,
  })
}
