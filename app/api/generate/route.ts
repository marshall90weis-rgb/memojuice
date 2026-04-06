import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'
import { PERSONAS, buildPersonaPrompt } from '@/lib/personas'
import type { PersonaId } from '@/lib/personas'
import type { GenerateRequest } from '@/types'

// ---------------------------------------------------------------------------
// Rate limiter — cookie-based session IDs (10 requests / session / day)
// ---------------------------------------------------------------------------
let ratelimit: Ratelimit | null = null
if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
  ratelimit = new Ratelimit({
    redis: Redis.fromEnv(),
    limiter: Ratelimit.slidingWindow(10, '1 d'),
    prefix: 'memojuice:rl',
  })
}

// ---------------------------------------------------------------------------
// DeepSeek client — OpenAI-compatible, just different baseURL + model
// ---------------------------------------------------------------------------
function createDeepSeekClient(apiKey: string): OpenAI {
  return new OpenAI({
    apiKey,
    baseURL: 'https://api.deepseek.com/v1',
  })
}

// DeepSeek model to use for all three personas
// deepseek-chat = DeepSeek-V3 (fast, cost-effective)
// deepseek-reasoner = DeepSeek-R1 (slower, stronger reasoning — optional for Marshall)
const DEEPSEEK_MODEL = process.env.DEEPSEEK_MODEL ?? 'deepseek-chat'

// Generate a random session ID for new visitors
function generateSessionId(): string {
  return `mj_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
}

// ---------------------------------------------------------------------------
// Market data fetch — Tavily (international) with Baidu fallback
// Set TAVILY_API_KEY for Tavily, or leave unset to skip market data
// ---------------------------------------------------------------------------
async function fetchMarketData(text: string): Promise<string> {
  const tavilyKey = process.env.TAVILY_API_KEY

  // Tavily (primary — global coverage)
  if (tavilyKey) {
    try {
      const keywords = text.split(/\s+/).slice(0, 8).join(' ')
      const res = await fetch('https://api.tavily.com/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          api_key: tavilyKey,
          query: `市场趋势 2026 ${keywords}`,
          search_depth: 'basic',
          max_results: 4,
          include_answer: true,
        }),
        signal: AbortSignal.timeout(5000),
      })
      if (res.ok) {
        const data = await res.json()
        const snippets = (data.results ?? [])
          .map((r: { title: string; content: string }) => `${r.title}: ${r.content}`)
          .join('\n\n')
        return data.answer ? `摘要: ${data.answer}\n\n${snippets}` : snippets
      }
    } catch {
      // fall through to no market data
    }
  }

  // No market data available — Jason will still analyze without live data
  return ''
}

export async function POST(req: NextRequest) {
  const requestStart = Date.now()

  // Session cookie — read or assign
  const existingSessionId = req.cookies.get('mj_session')?.value
  const sessionId = existingSessionId ?? generateSessionId()

  // Rate limiting
  if (ratelimit) {
    const { success, remaining } = await ratelimit.limit(sessionId)
    if (!success) {
      return NextResponse.json(
        { error: '今天的次数用完了，明天再来！' },
        { status: 429 }
      )
    }
    void remaining
  }

  try {
    const deepseekKey = process.env.DEEPSEEK_API_KEY
    if (!deepseekKey) {
      return NextResponse.json({ error: 'Service temporarily unavailable' }, { status: 503 })
    }

    const client = createDeepSeekClient(deepseekKey)

    const body = (await req.json()) as GenerateRequest
    const { text, persona: personaId } = body

    if (!text || !personaId) {
      return NextResponse.json({ error: 'text and persona are required' }, { status: 400 })
    }

    if (text.length > 5000) {
      return NextResponse.json({ error: '内容太长，请控制在5000字以内' }, { status: 400 })
    }

    const persona = PERSONAS[personaId as PersonaId]
    if (!persona) {
      return NextResponse.json({ error: 'Invalid persona' }, { status: 400 })
    }

    // Fetch market data for Jason (best-effort, non-blocking)
    let marketData = ''
    if (persona.usesTavily) {
      marketData = await fetchMarketData(text)
    }

    const prompt = buildPersonaPrompt(persona, text, marketData || undefined)

    const aiStart = Date.now()

    // All three personas use DeepSeek — same SDK, same model
    // Marshall can optionally use deepseek-reasoner for deeper analysis
    const model = (personaId === 'marshall' && process.env.DEEPSEEK_REASONER_FOR_MARSHALL === 'true')
      ? 'deepseek-reasoner'
      : DEEPSEEK_MODEL

    const response = await client.chat.completions.create({
      model,
      messages: [{ role: 'user', content: prompt }],
      temperature: personaId === 'marshall' ? 0.3 : 0.7, // Marshall is analytical, lower temp
      max_tokens: 2000,
      // Note: deepseek-chat supports response_format json_object
      // deepseek-reasoner does not — we handle JSON extraction via regex below
      ...(model === 'deepseek-chat' ? { response_format: { type: 'json_object' as const } } : {}),
    })

    const rawJson = response.choices[0].message.content ?? '{}'
    const apiDurationMs = Date.now() - aiStart

    // Extract JSON if wrapped in markdown code fences (deepseek-reasoner wraps output)
    const jsonMatch = rawJson.match(/```(?:json)?\s*([\s\S]*?)```/)
    const cleanJson = jsonMatch ? jsonMatch[1].trim() : rawJson.trim()

    let insight: unknown
    try {
      insight = JSON.parse(cleanJson)
    } catch {
      console.error('[generate] AI returned malformed JSON, persona:', personaId, 'raw:', rawJson.slice(0, 200))
      return NextResponse.json({ error: 'AI 响应解析失败，请重试' }, { status: 502 })
    }

    // Persist to Supabase — non-blocking, swallow errors
    try {
      const { saveMemo, saveInsight } = await import('@/lib/db')
      const memo = await saveMemo(text, personaId)
      const insightObj = insight as Record<string, unknown>
      await saveInsight(memo.id, personaId, {
        ...insightObj,
        _memo_preview: text.slice(0, 150),
        _analytics: {
          session_id: sessionId,
          persona: personaId,
          ts: new Date().toISOString(),
          input_length: text.length,
          output_length: JSON.stringify(insight).length,
          api_duration_ms: apiDurationMs,
          total_duration_ms: Date.now() - requestStart,
          model,
        },
      })
    } catch (dbErr) {
      console.error('[generate] DB save failed:', dbErr instanceof Error ? dbErr.message : 'unknown')
    }

    const res = NextResponse.json({ insight, persona: personaId })

    if (!existingSessionId) {
      res.cookies.set('mj_session', sessionId, {
        maxAge: 60 * 60 * 24 * 30,
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
      })
    }

    return res
  } catch (err) {
    console.error('[generate] Unhandled error:', err instanceof Error ? err.message : err)
    return NextResponse.json({ error: '生成失败，请重试' }, { status: 500 })
  }
}
