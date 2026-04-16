import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'
import { PERSONAS } from '@/lib/personas'
import type { PersonaId } from '@/lib/personas'
import { createProject, addMessage, touchProject, getMessage, getRecentMessages } from '@/lib/chat'
import { getUser, isProSubscriber, getAnalysisCount, incrementAnalysisCount } from '@/lib/supabase-auth'
import { FREE_TIER_LIMIT } from '@/lib/stripe'
import { extractTimelineFromReplies } from '@/lib/timeline-extract'
import { upsertTimelineFromArtifact, recordTimelineActivity, getProjectTimeline } from '@/lib/timeline'
import type { ArtifactData } from '@/lib/artifact'

// ---------------------------------------------------------------------------
// Rate limiter — 20 requests / session / day (prevents API abuse)
// ---------------------------------------------------------------------------
let ratelimit: Ratelimit | null = null
if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
  ratelimit = new Ratelimit({
    redis: Redis.fromEnv(),
    limiter: Ratelimit.slidingWindow(20, '1 d'),
    prefix: 'memojuice:rl:chat',
  })
}

const PERSONA_IDS: PersonaId[] = ['christal', 'jason', 'marshall']

interface PriorReply {
  personaId: PersonaId
  content: string
}

function buildChatSystemPrompt(
  personaId: PersonaId,
  lang: 'zh' | 'en',
  priorReplies: PriorReply[] = []
): string {
  const persona = PERSONAS[personaId]
  const langInstruction = lang === 'en' ? 'Please reply in English.' : '请用中文回复。'

  let priorAwarenessInstruction = ''
  if (priorReplies.length > 0) {
    const names = priorReplies.map((r) => PERSONAS[r.personaId].name).join('、')
    priorAwarenessInstruction = lang === 'en'
      ? `\nNote: Before you, ${names} already responded. Your reply should build on their points — you can agree, challenge, add nuance, or approach from a different angle. Avoid repeating what they already said.`
      : `\n注意：在你之前，${names}已经发言了。你的回复要体现你看到了他们的观点——可以认同、补充、挑战或从不同角度切入，避免重复已说的内容。`
  }

  const actionPlanInstruction = lang === 'en'
    ? `\nAt the end of your reply, add a separator line "---ACTION---" followed by 1-3 specific action items (one per line, each starting with "·").`
    : `\n在回复正文结束后，加一行"---ACTION---"，然后给出1-3条具体行动建议（每条单独一行，以"·"开头）。`

  return `${persona.systemPrompt}

---

${lang === 'en'
  ? `You are in a startup/side-hustle discussion group. The user shared an idea, and you and two other co-founders help them think it through.`
  : `你现在在一个创业/副业想法讨论群里。用户提出了想法，你和其他两位合伙人一起帮助他们思考。`
}

${langInstruction}
${priorAwarenessInstruction}
${actionPlanInstruction}

${lang === 'en' ? `Rules:
1. Natural conversational tone, like real people chatting
2. Main discussion 80–150 words, concise and impactful
3. Show your professional perspective (${persona.title})
4. No JSON format, use natural language
5. Ask questions, challenge assumptions, give concrete advice
6. Don't start with "As an AI", jump straight into content
7. Build on conversation history, don't repeat yourself` : `回复规则：
1. 用自然的对话语气，就像真人在微信群里说话
2. 正文控制在 80-150 字之间，精炼有力
3. 体现你的专业视角（${persona.title}）
4. 不要使用 JSON 格式，直接用自然语言
5. 可以提问、挑战假设、给出具体建议
6. 不要用"作为 AI"开头，直接进入内容
7. 基于对话历史延续讨论，不要重复已说过的内容`}`
}

// Build OpenAI-format messages for a persona, including prior replies in this round
function buildPersonaMessages(
  personaId: PersonaId,
  historyMsgs: Array<{ role: string; content: string }>,
  currentUserContent: string,
  priorReplies: PriorReply[] = []
): Array<{ role: 'user' | 'assistant'; content: string }> {
  const result: Array<{ role: 'user' | 'assistant'; content: string }> = []

  for (const msg of historyMsgs) {
    if (msg.role === 'user') {
      result.push({ role: 'user', content: msg.content })
    } else if (msg.role === personaId) {
      result.push({ role: 'assistant', content: msg.content })
    }
  }

  // Append current user message, prefixed with prior replies in this round
  let userTurnContent = currentUserContent
  if (priorReplies.length > 0) {
    const priorContext = priorReplies
      .map((r) => `[${PERSONAS[r.personaId].name}]: ${r.content}`)
      .join('\n\n')
    userTurnContent = `${currentUserContent}\n\n---\n${priorContext}`
  }

  result.push({ role: 'user', content: userTurnContent })
  return result
}

// Extract action plan from full content using ---ACTION--- separator
function extractActionPlan(content: string): { main: string; actionPlan: string } {
  const SEP = '---ACTION---'
  const idx = content.indexOf(SEP)
  if (idx === -1) return { main: content, actionPlan: '' }
  return {
    main: content.slice(0, idx).trim(),
    actionPlan: content.slice(idx + SEP.length).trim(),
  }
}

function createDeepSeekClient(): OpenAI {
  return new OpenAI({
    apiKey: process.env.DEEPSEEK_API_KEY ?? '',
    baseURL: 'https://api.deepseek.com/v1',
  })
}

function getSessionId(req: NextRequest): string {
  return req.cookies.get('mj_session')?.value ?? `anon_${Date.now()}`
}

function sseEvent(data: unknown): string {
  return `data: ${JSON.stringify(data)}\n\n`
}

// POST /api/chat — SSE streaming response
export async function POST(req: NextRequest) {
  if (!process.env.DEEPSEEK_API_KEY) {
    return NextResponse.json({ error: 'Service unavailable' }, { status: 503 })
  }

  // ── Rate limiting ──────────────────────────────────────────────────────────
  const sessionId = getSessionId(req)
  if (ratelimit) {
    const { success } = await ratelimit.limit(sessionId)
    if (!success) {
      return NextResponse.json({ error: 'Rate limit exceeded, please try again later' }, { status: 429 })
    }
  }

  // ── Paywall check ──────────────────────────────────────────────────────────
  const user = await getUser()
  const [analysisCount, isPro] = await Promise.all([
    getAnalysisCount(user?.id, user ? null : sessionId),
    user ? isProSubscriber(user.id) : Promise.resolve(false),
  ])

  if (!isPro && analysisCount >= FREE_TIER_LIMIT) {
    return NextResponse.json(
      { error: 'free_tier_exceeded', used: analysisCount, limit: FREE_TIER_LIMIT },
      { status: 402 }
    )
  }
  // ───────────────────────────────────────────────────────────────────────────

  const body = await req.json() as {
    message: string
    projectId?: string
    replyToId?: string
    targetPersona?: PersonaId
    lang?: 'zh' | 'en'
  }

  const { message, projectId, replyToId, targetPersona, lang = 'zh' } = body

  if (!message?.trim()) {
    return NextResponse.json({ error: 'Message is required' }, { status: 400 })
  }
  if (message.length > 2000) {
    return NextResponse.json({ error: '消息太长，请控制在2000字以内' }, { status: 400 })
  }

  // Resolve reply-to content
  let replyToContent: string | undefined
  if (replyToId) {
    const replyMsg = await getMessage(replyToId)
    replyToContent = replyMsg?.content
  }

  // Create or reuse project
  let currentProjectId = projectId
  let isNewProject = false
  if (!currentProjectId) {
    const title = message.slice(0, 30) + (message.length > 30 ? '...' : '')
    const project = await createProject(sessionId, title, user?.id ?? null)
    currentProjectId = project.id
    isNewProject = true
  }

  // Fetch recent history BEFORE saving the new user message
  const recentMsgs = await getRecentMessages(currentProjectId, 20)

  // Save user message
  const userMsg = await addMessage(currentProjectId, 'user', message, replyToId)

  const respondingPersonas = targetPersona ? [targetPersona] : PERSONA_IDS

  const encoder = new TextEncoder()

  const stream = new ReadableStream({
    async start(controller) {
      const enqueue = (data: unknown) => {
        controller.enqueue(encoder.encode(sseEvent(data)))
      }

      enqueue({ type: 'init', projectId: currentProjectId, isNewProject, userMessageId: userMsg.id })

      const client = createDeepSeekClient()

      // Completed replies in this round (each persona can see the previous ones)
      const completedReplies: PriorReply[] = []
      const actionPlans: Partial<Record<PersonaId, string>> = {}

      // Sequential execution: Christal → Jason → Marshall
      for (const personaId of respondingPersonas) {
        const userContent = replyToContent
          ? `（引用了消息："${replyToContent.slice(0, 100)}${replyToContent.length > 100 ? '...' : ''}"）\n\n${message}`
          : message

        const chatMessages = buildPersonaMessages(
          personaId,
          recentMsgs,
          userContent,
          completedReplies
        )

        enqueue({ type: 'persona_start', personaId })

        let fullContent = ''
        try {
          const streamResp = await client.chat.completions.create({
            model: process.env.DEEPSEEK_MODEL ?? 'deepseek-chat',
            messages: [
              {
                role: 'system',
                content: buildChatSystemPrompt(personaId, lang, completedReplies),
              },
              ...chatMessages,
            ],
            temperature: personaId === 'marshall' ? 0.4 : 0.8,
            max_tokens: 500,
            stream: true,
          })

          for await (const chunk of streamResp) {
            const delta = chunk.choices[0]?.delta?.content ?? ''
            if (delta) {
              fullContent += delta
              enqueue({ type: 'delta', personaId, delta })
            }
          }

          const { main, actionPlan } = extractActionPlan(fullContent)
          actionPlans[personaId] = actionPlan

          const savedMsg = await addMessage(currentProjectId!, personaId, fullContent)
          enqueue({
            type: 'persona_done',
            personaId,
            messageId: savedMsg.id,
            content: fullContent,
            actionPlan,
          })

          // Pass main content (without action plan) to the next persona
          completedReplies.push({ personaId, content: main || fullContent })
        } catch (err) {
          enqueue({
            type: 'persona_error',
            personaId,
            error: err instanceof Error ? err.message : 'unknown',
          })
          // Continue to next persona even on error
        }
      }

      // After all personas complete, emit the merged action plan
      const hasPlans = Object.values(actionPlans).some(Boolean)
      if (hasPlans) {
        enqueue({
          type: 'action_plan_ready',
          plans: {
            christal: actionPlans.christal ?? '',
            jason: actionPlans.jason ?? '',
            marshall: actionPlans.marshall ?? '',
            roundId: userMsg.id,
          },
        })
      }

      await touchProject(currentProjectId!).catch(() => {})
      // Increment analysis count after successful completion
      await incrementAnalysisCount(user?.id, user ? null : sessionId).catch(() => {})

      // ── Timeline extraction (90-day companion) ──────────────────────────
      // Run only when we have full 3-persona output and no timeline exists
      // yet (first analysis round). Single-persona replies and later rounds
      // skip extraction to keep latency + cost low. Best-effort; any
      // failure is swallowed so the chat stream always closes cleanly.
      const isFullRound = !targetPersona && respondingPersonas.length === PERSONA_IDS.length
      if (isFullRound) {
        try {
          const existing = await getProjectTimeline(currentProjectId!)
          if (!existing || !existing.day90Vision) {
            const replyByPersona = (pid: PersonaId) =>
              completedReplies.find((r) => r.personaId === pid)?.content ?? ''

            const timeline = await extractTimelineFromReplies({
              idea: message,
              christal: replyByPersona('christal'),
              jason: replyByPersona('jason'),
              marshall: replyByPersona('marshall'),
              lang,
            })

            if (timeline) {
              // Build a minimal ArtifactData so upsertTimelineFromArtifact
              // can reuse its payload shape. We don't need structured
              // JSON here — the timeline IS the structured output.
              const artifactLike: ArtifactData = {
                idea: message,
                title: message.slice(0, 48),
                christal: { analysis: '', bullets: [], structured: null },
                jason: { analysis: '', bullets: [], structured: null },
                marshall: { analysis: '', bullets: [], structured: null },
                nextSteps: [],
                pullQuote: '',
                timeline,
              }
              const saved = await upsertTimelineFromArtifact(currentProjectId!, artifactLike)
              if (saved) {
                enqueue({ type: 'timeline_ready', timeline: saved })
              }
            }
          }
        } catch {
          // Swallow — timeline is best-effort
        }
      }

      // Any full round counts as activity for streak tracking
      await recordTimelineActivity(currentProjectId!).catch(() => {})

      enqueue({ type: 'done' })
      controller.close()
    },
  })

  const res = new NextResponse(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  })

  if (!req.cookies.get('mj_session')?.value) {
    res.cookies.set('mj_session', sessionId, {
      maxAge: 60 * 60 * 24 * 30,
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
    })
  }

  return res
}
