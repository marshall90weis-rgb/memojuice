import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import OpenAI from 'openai'
import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'
import { PERSONAS, buildPersonaPrompt } from '@/lib/personas'
import type { PersonaId } from '@/lib/personas'
import type { GenerateRequest } from '@/types'

// ---------------------------------------------------------------------------
// Rate limiter — cookie-based session IDs (10 requests / session / day)
// Falls back to IP if Upstash env vars are not set (e.g. local dev)
// ---------------------------------------------------------------------------
let ratelimit: Ratelimit | null = null
if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
  ratelimit = new Ratelimit({
    redis: Redis.fromEnv(),
    limiter: Ratelimit.slidingWindow(10, '1 d'),
    prefix: 'memojuice:rl',
  })
}

// Generate a random session ID for new visitors
function generateSessionId(): string {
  return `mj_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
}

async function fetchMarketData(text: string): Promise<string> {
  const apiKey = process.env.TAVILY_API_KEY
  if (!apiKey) return ''

  try {
    const keywords = text.split(' ').slice(0, 8).join(' ')

    const res = await fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: apiKey,
        query: `market trends 2026 ${keywords}`,
        search_depth: 'basic',
        max_results: 4,
        include_answer: true,
      }),
    })

    if (!res.ok) return ''
    const data = await res.json()

    const snippets = (data.results ?? [])
      .map((r: { title: string; content: string }) => `${r.title}: ${r.content}`)
      .join('\n\n')

    return data.answer ? `Summary: ${data.answer}\n\n${snippets}` : snippets
  } catch {
    return ''
  }
}

export async function POST(req: NextRequest) {
  const requestStart = Date.now()

  // ------------------------------------------------------------------
  // Session cookie — read or assign
  // ------------------------------------------------------------------
  const existingSessionId = req.cookies.get('mj_session')?.value
  const sessionId = existingSessionId ?? generateSessionId()

  // ------------------------------------------------------------------
  // Rate limiting (cookie-based, not IP — avoids NAT issues on Vercel)
  // ------------------------------------------------------------------
  if (ratelimit) {
    const { success, remaining } = await ratelimit.limit(sessionId)
    if (!success) {
      const res = NextResponse.json(
        { error: 'Too many requests — come back tomorrow!' },
        { status: 429 }
      )
      if (!existingSessionId) {
        res.cookies.set('mj_session', sessionId, { maxAge: 60 * 60 * 24 * 30, httpOnly: true, sameSite: 'lax' })
      }
      return res
    }
    // remaining is available for headers if needed
    void remaining
  }

  try {
    const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY ?? '' })
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY ?? '' })

    const body = (await req.json()) as GenerateRequest
    const { text, persona: personaId } = body

    if (!text || !personaId) {
      return NextResponse.json({ error: 'text and persona are required' }, { status: 400 })
    }

    const persona = PERSONAS[personaId as PersonaId]
    if (!persona) {
      return NextResponse.json({ error: 'Invalid persona' }, { status: 400 })
    }

    // Fetch market data for Jason
    let marketData = ''
    if (persona.usesTavily) {
      marketData = await fetchMarketData(text)
    }

    const prompt = buildPersonaPrompt(persona, text, marketData || undefined)

    const aiStart = Date.now()
    let rawJson: string

    if (personaId === 'jason') {
      const response = await openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
        max_tokens: 2000,
        response_format: { type: 'json_object' },
      })
      rawJson = response.choices[0].message.content ?? '{}'
    } else {
      const response = await anthropic.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 2000,
        messages: [{ role: 'user', content: prompt }],
      })
      const block = response.content[0]
      rawJson = block.type === 'text' ? block.text : '{}'
    }

    const apiDurationMs = Date.now() - aiStart

    // Extract JSON if wrapped in markdown code fences
    const jsonMatch = rawJson.match(/```(?:json)?\s*([\s\S]*?)```/)
    const cleanJson = jsonMatch ? jsonMatch[1].trim() : rawJson.trim()

    const insight = JSON.parse(cleanJson)

    // ------------------------------------------------------------------
    // Persist to Supabase — analytics + memo/insight (non-blocking)
    // Error swallowed: user still gets AI response on DB failure
    // ------------------------------------------------------------------
    try {
      const { saveMemo, saveInsight } = await import('@/lib/db')
      const memo = await saveMemo(text, personaId)
      await saveInsight(memo.id, personaId, {
        ...insight,
        _memo_preview: text.slice(0, 150),
        // Analytics fields for validation experiment
        _analytics: {
          session_id: sessionId,
          persona: personaId,
          ts: new Date().toISOString(),
          input_length: text.length,
          output_length: JSON.stringify(insight).length,
          api_duration_ms: apiDurationMs,
          total_duration_ms: Date.now() - requestStart,
        },
      })
    } catch {
      // DB save failed silently — user still gets AI response
    }

    const res = NextResponse.json({ insight, persona: personaId })

    // Set session cookie if this is a new visitor
    if (!existingSessionId) {
      res.cookies.set('mj_session', sessionId, {
        maxAge: 60 * 60 * 24 * 30, // 30 days
        httpOnly: true,
        sameSite: 'lax',
      })
    }

    return res
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Generation failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
