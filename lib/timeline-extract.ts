// Extract structured timeline data from free-form persona replies.
//
// The /api/chat route prompts personas for conversational text (80-150 words
// per reply), so extractArtifact's JSON parser returns null. Rather than
// forcing every reply to be JSON (which would break the group-chat feel),
// we run a single cheap extraction call AFTER all three personas have
// finished — the LLM re-reads the transcript and pulls out:
//   · day_90_vision          (Christal's 90-day milestone in one sentence)
//   · daily_checklist        (3-5 items from Christal's text)
//   · north_star_metric      (Marshall's north star)
//   · month_6_revenue        (Jason's 6-month projection)
//   · break_even_condition   (Jason's break-even)
//   · kill_conditions        (Jason's stop signals, 1-3 items)
//
// Cost at DeepSeek V3 rates (~$0.14/M input, $0.28/M output):
//   · Input  ~1500 tokens (system + 3 replies)
//   · Output ~200 tokens  (JSON only)
//   · ≈ $0.00027 per extraction — safe to run on every new round.

import OpenAI from 'openai'
import type { TimelineData } from './artifact'

interface ExtractionInput {
  idea: string
  christal: string
  jason: string
  marshall: string
  lang: 'zh' | 'en'
}

function buildExtractionPrompt(input: ExtractionInput): string {
  const { idea, christal, jason, marshall, lang } = input

  const schemaDoc = lang === 'en'
    ? `Extract the following fields. If a field is not clearly present in any reply, return null (for strings) or [] (for arrays). Do not invent values.

{
  "day_90_vision": string | null,          // Christal's "what success looks like at 90 days" in one sentence
  "daily_checklist": string[],             // 3-5 short daily habits from Christal's reply (strip bullet prefixes)
  "north_star_metric": string | null,      // Marshall's single most important number
  "month_6_revenue": string | null,        // Jason's 6-month revenue projection (e.g. "$3k MRR")
  "break_even_condition": string | null,   // Jason's break-even (e.g. "200 paying users")
  "kill_conditions": string[]              // 1-3 signals to pivot/stop from Jason's reply
}`
    : `提取以下字段。若某个字段在三位合伙人回复中没有明确出现，请返回 null（字符串）或 []（数组）。不要编造内容。

{
  "day_90_vision": string | null,          // Christal 关于"90 天成功样貌"的一句话描述
  "daily_checklist": string[],             // Christal 建议的 3-5 条每日习惯（去掉项目符号）
  "north_star_metric": string | null,      // Marshall 提到的单一北极星指标
  "month_6_revenue": string | null,        // Jason 对 6 个月后的营收预估（如 "$3k MRR"）
  "break_even_condition": string | null,   // Jason 提到的盈亏平衡点（如 "200 付费用户"）
  "kill_conditions": string[]              // Jason 提到的 1-3 条止损/pivot 信号
}`

  const instruction = lang === 'en'
    ? 'You are a structured-data extractor. Read the startup idea and the three co-founders\' replies, then output ONLY a JSON object matching the schema below. No markdown, no commentary — just the JSON.'
    : '你是一个结构化数据提取器。阅读以下创业想法和三位合伙人的回复，然后只输出一个匹配下方 schema 的 JSON 对象。不要 markdown，不要解释，只要 JSON。'

  return `${instruction}

--- SCHEMA ---
${schemaDoc}
--- END SCHEMA ---

--- IDEA ---
${idea.slice(0, 500)}
--- END IDEA ---

--- CHRISTAL (executor / 15-min plan) ---
${christal.slice(0, 1500)}
--- END CHRISTAL ---

--- JASON (market / ROI) ---
${jason.slice(0, 1500)}
--- END JASON ---

--- MARSHALL (first principles) ---
${marshall.slice(0, 1500)}
--- END MARSHALL ---

Respond with valid JSON only.`
}

function asString(v: unknown): string | null {
  return typeof v === 'string' && v.trim() ? v.trim() : null
}

function asStringArray(v: unknown, max = 5): string[] {
  if (!Array.isArray(v)) return []
  return v
    .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
    .slice(0, max)
}

function normalizePayload(raw: unknown): TimelineData | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const obj = raw as Record<string, unknown>

  const result: TimelineData = {
    day90Vision: asString(obj.day_90_vision),
    dailyChecklist: asStringArray(obj.daily_checklist, 5),
    northStar: asString(obj.north_star_metric),
    month6Revenue: asString(obj.month_6_revenue),
    breakEvenCondition: asString(obj.break_even_condition),
    killConditions: asStringArray(obj.kill_conditions, 3),
  }

  // Discard if nothing useful was extracted — avoids writing empty rows.
  const hasAny =
    result.day90Vision ||
    result.northStar ||
    result.month6Revenue ||
    result.breakEvenCondition ||
    result.dailyChecklist.length > 0 ||
    result.killConditions.length > 0

  return hasAny ? result : null
}

function stripFences(s: string): string {
  const fenced = s.match(/```(?:json)?\s*([\s\S]*?)\s*```/i)
  return fenced?.[1] ?? s
}

/**
 * Extract timeline data from free-form persona replies. Returns null on any
 * failure (missing API key, LLM error, invalid JSON, empty extraction) —
 * callers should treat extraction as best-effort.
 */
export async function extractTimelineFromReplies(
  input: ExtractionInput,
): Promise<TimelineData | null> {
  const apiKey = process.env.DEEPSEEK_API_KEY
  if (!apiKey) return null

  // Need at least one substantial persona reply to extract anything useful.
  const totalLen = input.christal.length + input.jason.length + input.marshall.length
  if (totalLen < 100) return null

  try {
    const client = new OpenAI({
      apiKey,
      baseURL: 'https://api.deepseek.com/v1',
    })

    const resp = await client.chat.completions.create({
      model: process.env.DEEPSEEK_MODEL ?? 'deepseek-chat',
      messages: [
        { role: 'system', content: 'You output only valid JSON. No markdown fences, no commentary.' },
        { role: 'user', content: buildExtractionPrompt(input) },
      ],
      temperature: 0.1,
      max_tokens: 600,
      response_format: { type: 'json_object' },
    })

    const raw = resp.choices[0]?.message?.content ?? ''
    if (!raw) return null

    let parsed: unknown
    try {
      parsed = JSON.parse(stripFences(raw))
    } catch {
      return null
    }

    return normalizePayload(parsed)
  } catch {
    return null
  }
}

// Exposed for testing the prompt + normalization without a live API call.
export const _internals = {
  buildExtractionPrompt,
  normalizePayload,
}
