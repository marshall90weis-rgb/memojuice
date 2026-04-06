import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import { PERSONAS } from '@/lib/personas'
import type { PersonaId } from '@/lib/personas'
import { createProject, addMessage, touchProject, getMessage } from '@/lib/chat'

const PERSONA_IDS: PersonaId[] = ['christal', 'jason', 'marshall']

// Per-persona chat system prompt — conversational, not structured JSON
function buildChatSystemPrompt(personaId: PersonaId, conversationHistory: string): string {
  const persona = PERSONAS[personaId]
  return `${persona.systemPrompt}

---

你现在在一个创业/副业想法讨论群里。用户提出了想法，你和其他两位合伙人一起帮助他们思考。

回复规则：
1. 用自然的对话语气，就像真人在微信群里说话
2. 回复控制在 80-180 字之间，精炼有力
3. 体现你的专业视角（${persona.title}）
4. 不要使用 JSON 格式，直接用中文自然语言
5. 可以提问、挑战假设、给出具体建议
6. 不要用"作为 AI"开头，直接进入内容

${conversationHistory ? `对话历史：\n${conversationHistory}` : ''}`
}

function createDeepSeekClient(): OpenAI {
  return new OpenAI({
    apiKey: process.env.DEEPSEEK_API_KEY ?? '',
    baseURL: 'https://api.deepseek.com/v1',
  })
}

async function generatePersonaReply(
  personaId: PersonaId,
  userMessage: string,
  conversationHistory: string,
  replyToContent?: string
): Promise<string> {
  const client = createDeepSeekClient()
  const userContent = replyToContent
    ? `（引用了消息："${replyToContent.slice(0, 100)}${replyToContent.length > 100 ? '...' : ''}"）\n\n${userMessage}`
    : userMessage

  const response = await client.chat.completions.create({
    model: process.env.DEEPSEEK_MODEL ?? 'deepseek-chat',
    messages: [
      { role: 'system', content: buildChatSystemPrompt(personaId, conversationHistory) },
      { role: 'user', content: userContent },
    ],
    temperature: personaId === 'marshall' ? 0.4 : 0.8,
    max_tokens: 400,
  })

  return response.choices[0].message.content ?? '（生成失败，请重试）'
}

function getSessionId(req: NextRequest): string {
  return req.cookies.get('mj_session')?.value ?? `anon_${Date.now()}`
}

// POST /api/chat
// Body: { message, projectId?, replyToId?, targetPersona? }
// - No projectId → create new project, all 3 personas reply
// - Has projectId + targetPersona → only that persona replies
// - Has projectId, no targetPersona → all 3 personas reply
export async function POST(req: NextRequest) {
  try {
    if (!process.env.DEEPSEEK_API_KEY) {
      return NextResponse.json({ error: 'Service unavailable' }, { status: 503 })
    }

    const body = await req.json() as {
      message: string
      projectId?: string
      replyToId?: string
      targetPersona?: PersonaId
    }

    const { message, projectId, replyToId, targetPersona } = body

    if (!message?.trim()) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 })
    }

    if (message.length > 2000) {
      return NextResponse.json({ error: '消息太长，请控制在2000字以内' }, { status: 400 })
    }

    const sessionId = getSessionId(req)

    // Resolve reply-to message content for context
    let replyToContent: string | undefined
    if (replyToId) {
      const replyMsg = await getMessage(replyToId)
      replyToContent = replyMsg?.content
    }

    // Create project if new, or use existing
    let currentProjectId = projectId
    let isNewProject = false

    if (!currentProjectId) {
      // New project — title is first 30 chars of message
      const title = message.slice(0, 30) + (message.length > 30 ? '...' : '')
      const project = await createProject(sessionId, title)
      currentProjectId = project.id
      isNewProject = true
    }

    // Save user message to DB
    const userMsg = await addMessage(currentProjectId, 'user', message, replyToId)

    // Build conversation history string for context
    // (simplified — last 10 messages)
    const conversationHistory = '' // Will be populated from DB in production

    // Determine which personas to respond
    const respondingPersonas = targetPersona ? [targetPersona] : PERSONA_IDS

    // Generate AI replies in parallel
    const replyPromises = respondingPersonas.map(async (personaId) => {
      try {
        const content = await generatePersonaReply(
          personaId,
          message,
          conversationHistory,
          replyToContent
        )
        const msg = await addMessage(currentProjectId!, personaId, content)
        return { personaId, messageId: msg.id, content }
      } catch (err) {
        console.error(`[chat] ${personaId} reply failed:`, err instanceof Error ? err.message : err)
        return null
      }
    })

    const replies = (await Promise.all(replyPromises)).filter(Boolean)

    // Update project timestamp
    await touchProject(currentProjectId).catch(() => {})

    const res = NextResponse.json({
      projectId: currentProjectId,
      isNewProject,
      userMessageId: userMsg.id,
      replies,
    })

    // Set session cookie if new visitor
    if (!req.cookies.get('mj_session')?.value) {
      res.cookies.set('mj_session', sessionId, {
        maxAge: 60 * 60 * 24 * 30,
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
      })
    }

    return res
  } catch (err) {
    console.error('[chat] Unhandled error:', err instanceof Error ? err.message : err)
    return NextResponse.json({ error: '发送失败，请重试' }, { status: 500 })
  }
}
