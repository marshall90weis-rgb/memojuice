// Weekly recap generator + kill-signal detector.
//
// Called by the /api/cron/weekly route. For each active project:
//   1. Summarise the week's progress (using timeline + recent messages)
//   2. Check if any kill_conditions appear to have been triggered
//   3. Write the recap into project_checkins + optionally set kill_triggered_at
//
// One LLM call per project (DeepSeek, JSON mode). Cost ~$0.0003/project at
// V3 rates (similar to timeline extraction). The cron should run once/week,
// so even 1000 active projects = ~$0.30/week.

import OpenAI from 'openai'
import { createServerClient } from './supabase'
import type { Database } from './supabase'

type TimelineRow = Database['public']['Tables']['project_timelines']['Row']

interface RecapInput {
  idea: string
  northStar: string | null
  day90Vision: string | null
  killConditions: string[]
  streakDays: number
  currentWeek: number
  recentMessages: string[]
}

interface RecapOutput {
  summary: string
  killTriggered: boolean
  killReason: string | null
  persona: 'christal' | 'jason' | 'marshall'
}

// Rotate the persona each week: Christal → Jason → Marshall → …
const PERSONA_ROTATION: Array<'christal' | 'jason' | 'marshall'> = [
  'christal', 'jason', 'marshall',
]

function pickPersona(weekNumber: number): 'christal' | 'jason' | 'marshall' {
  return PERSONA_ROTATION[(weekNumber - 1) % 3]
}

function buildRecapPrompt(input: RecapInput, persona: string): string {
  const kills = input.killConditions.length > 0
    ? input.killConditions.map((k) => `  - ${k}`).join('\n')
    : '  (none)'

  const msgs = input.recentMessages.length > 0
    ? input.recentMessages.slice(-10).join('\n---\n')
    : '(no recent messages)'

  return `You are ${persona}, a startup co-founder doing the Week ${input.currentWeek} weekly check-in for this project.

Context:
- Original idea: ${input.idea?.slice(0, 300) ?? '(unknown)'}
- 90-day vision: ${input.day90Vision ?? '(not set)'}
- North star metric: ${input.northStar ?? '(not set)'}
- Current streak: ${input.streakDays} days
- Kill conditions set by the team:
${kills}

Recent conversation (last 7 days, truncated):
${msgs.slice(0, 3000)}

Your task:
1. Write a brief, motivational weekly recap (2-4 sentences) in your persona's voice. Reference specific progress or lack thereof.
2. Evaluate whether any kill condition has been triggered based on the evidence. Be conservative — only flag "triggered" if the evidence is strong.

Output ONLY this JSON (no markdown, no commentary):
{
  "summary": "Your 2-4 sentence recap...",
  "kill_triggered": false,
  "kill_reason": null
}

If a kill condition IS triggered:
{
  "summary": "Your recap addressing the concern...",
  "kill_triggered": true,
  "kill_reason": "Which kill condition and why"
}`
}

function stripFences(s: string): string {
  const fenced = s.match(/```(?:json)?\s*([\s\S]*?)\s*```/i)
  return fenced?.[1] ?? s
}

async function callLLM(prompt: string): Promise<RecapOutput | null> {
  const apiKey = process.env.DEEPSEEK_API_KEY
  if (!apiKey) return null

  try {
    const client = new OpenAI({
      apiKey,
      baseURL: 'https://api.deepseek.com/v1',
    })

    const resp = await client.chat.completions.create({
      model: process.env.DEEPSEEK_MODEL ?? 'deepseek-chat',
      messages: [
        { role: 'system', content: 'You output only valid JSON. No markdown fences, no commentary.' },
        { role: 'user', content: prompt },
      ],
      temperature: 0.3,
      max_tokens: 400,
      response_format: { type: 'json_object' },
    })

    const raw = resp.choices[0]?.message?.content ?? ''
    if (!raw) return null

    const parsed = JSON.parse(stripFences(raw)) as Record<string, unknown>
    const summary = typeof parsed.summary === 'string' ? parsed.summary.trim() : ''
    if (!summary) return null

    return {
      summary,
      killTriggered: parsed.kill_triggered === true,
      killReason: typeof parsed.kill_reason === 'string' ? parsed.kill_reason : null,
      persona: 'christal',
    }
  } catch {
    return null
  }
}

export interface CronResult {
  processed: number
  skipped: number
  errors: number
}

/**
 * Process weekly recaps for all active projects. "Active" means:
 *   - has a project_timelines row (timeline was set up)
 *   - last_activity_at within the past 14 days (not abandoned)
 *   - last_recap_at is null OR more than 6 days ago (debounce)
 *
 * Each eligible project gets one LLM call to generate the recap.
 * Best-effort: individual failures are logged but never thrown.
 */
export async function processWeeklyRecaps(): Promise<CronResult> {
  const result: CronResult = { processed: 0, skipped: 0, errors: 0 }

  const client = createServerClient()
  const fourteenDaysAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString()
  const sixDaysAgo = new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString()

  const { data: timelines, error } = await client
    .from('project_timelines')
    .select('project_id, north_star, day_90_vision, kill_conditions, streak_days, current_week, last_recap_at')
    .gte('last_activity_at', fourteenDaysAgo)
    .order('last_activity_at', { ascending: false })
    .limit(50)

  if (error || !timelines) return result

  for (const row of timelines as TimelineRow[]) {
    if (row.last_recap_at && row.last_recap_at > sixDaysAgo) {
      result.skipped++
      continue
    }

    try {
      const { data: project } = await client
        .from('projects')
        .select('title')
        .eq('id', row.project_id)
        .maybeSingle()

      const { data: messages } = await client
        .from('messages')
        .select('role, content')
        .eq('project_id', row.project_id)
        .order('created_at', { ascending: false })
        .limit(10)

      const recentMsgs = (messages ?? []).map(
        (m: { role: string; content: string }) => `[${m.role}]: ${m.content.slice(0, 300)}`
      )

      const persona = pickPersona(row.current_week)

      const recapResult = await callLLM(
        buildRecapPrompt(
          {
            idea: (project as { title: string } | null)?.title ?? '',
            northStar: row.north_star,
            day90Vision: row.day_90_vision,
            killConditions: (row.kill_conditions as string[]) ?? [],
            streakDays: row.streak_days,
            currentWeek: row.current_week,
            recentMessages: recentMsgs,
          },
          persona,
        ),
      )

      if (!recapResult) {
        result.errors++
        continue
      }

      await client.from('project_checkins').upsert(
        {
          project_id: row.project_id,
          week_number: row.current_week,
          persona_id: persona,
          generated_message: recapResult.summary,
        } as never,
        { onConflict: 'project_id,week_number,persona_id' },
      )

      const updatePayload: Record<string, unknown> = {
        last_recap_at: new Date().toISOString(),
        last_checkin_at: new Date().toISOString(),
      }

      if (recapResult.killTriggered) {
        updatePayload.kill_triggered_at = new Date().toISOString()
      }

      await client
        .from('project_timelines')
        .update(updatePayload as never)
        .eq('project_id', row.project_id)

      result.processed++
    } catch (err) {
      console.error(`[cron-recap] Error for project ${row.project_id}:`, err)
      result.errors++
    }
  }

  return result
}
