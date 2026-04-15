// Extract structured artifact sections from a project's conversation.
// Maps the last analysis round to a one-pager structure:
//   - idea       → user's first message
//   - marshall   → Marshall's latest reply (first-principles / problem framing)
//   - jason      → Jason's latest reply (market take)
//   - christal   → Christal's latest reply (execution / MVP path)
//   - nextSteps  → combined action plan bullets from the action-plan section
//   - pullQuote  → strongest soundbite (first sentence of Marshall's reply)
//   - timeline   → (new) 90-day companion data extracted from JSON-formatted
//                  persona replies if present. Graceful fallback to null when
//                  replies are free-form conversational text.
//
// No extra LLM calls — pure parsing of existing ---ACTION--- delimiter and
// any JSON blobs the personas happen to emit (the `/api/generate` route asks
// for JSON; `/api/chat` asks for free text).

import type { ChristalInsight, JasonInsight, MarshallInsight } from '@/types'

export type PersonaKey = 'christal' | 'jason' | 'marshall'

export interface ArtifactMessage {
  id: string
  role: string
  content: string
  created_at?: string
}

export interface PersonaSection {
  /** Analysis portion, i.e. text BEFORE the ---ACTION--- separator. */
  analysis: string
  /** Action plan bullets (one string per bullet) AFTER the separator. */
  bullets: string[]
  /**
   * Structured JSON payload if the persona emitted one (e.g. from
   * `/api/generate`). Null when the reply was conversational / free-form.
   */
  structured: Record<string, unknown> | null
}

/** The 90-day companion view, derived from the three personas' structured output. */
export interface TimelineData {
  /** Marshall.north_star_metric */
  northStar: string | null
  /** Christal.milestone_90_days */
  day90Vision: string | null
  /** Christal.daily_checklist */
  dailyChecklist: string[]
  /** Jason.revenue_model.month_6_projection */
  month6Revenue: string | null
  /** Jason.revenue_model.break_even */
  breakEvenCondition: string | null
  /** Jason.kill_conditions */
  killConditions: string[]
}

export interface ArtifactData {
  idea: string
  title: string
  christal: PersonaSection
  jason: PersonaSection
  marshall: PersonaSection
  nextSteps: string[]
  pullQuote: string
  /** 90-day companion data. Null when no structured JSON was emitted. */
  timeline: TimelineData | null
}

const SEPARATOR = '---ACTION---'

function splitAnalysisAndAction(raw: string): { analysis: string; actionRaw: string } {
  const idx = raw.indexOf(SEPARATOR)
  if (idx < 0) return { analysis: raw.trim(), actionRaw: '' }
  return {
    analysis: raw.slice(0, idx).trim(),
    actionRaw: raw.slice(idx + SEPARATOR.length).trim(),
  }
}

/** Parse bullet lines from an action block. Handles `-`, `*`, `1.`, `•`, `·`, and plain newlines.
 *  (The chat prompt in app/api/chat/route.ts instructs personas to use `·` U+00B7,
 *  so we accept both U+2022 and U+00B7 bullets.) */
function parseBullets(actionRaw: string): string[] {
  if (!actionRaw) return []
  return actionRaw
    .split(/\n+/)
    .map((l) => l.replace(/^\s*(?:[-*•·]|\d+[.)])\s*/, '').trim())
    .filter(Boolean)
    .slice(0, 6)
}

/** Take the first 1-2 complete sentences, capped at 140 chars. Good for social preview. */
function firstSoundbite(text: string): string {
  const cleaned = text.replace(/\s+/g, ' ').trim()
  if (!cleaned) return ''
  // Split on zh/en sentence terminators
  const match = cleaned.match(/^(.+?[。！？!?.])(\s|$)/)
  const sentence = match ? match[1] : cleaned
  if (sentence.length <= 140) return sentence
  return sentence.slice(0, 137) + '...'
}

/** Find the most recent message by a given persona. */
function latestByRole(messages: ArtifactMessage[], role: PersonaKey): string {
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i].role === role) return messages[i].content ?? ''
  }
  return ''
}

// ─── JSON extraction ────────────────────────────────────────────────────────
// Personas reply in natural language in /api/chat, but /api/generate and
// future "deep research" flows emit structured JSON. We want to be robust to:
//   · raw JSON          → { ... }
//   · markdown fences   → ```json { ... } ```
//   · embedded block    → "here you go: { ... } some trailing text"
// We also want to NOT false-positive on conversational text that happens to
// contain braces (e.g. "I think {something}"), so we require the parsed
// payload to contain at least one known persona field.

const PERSONA_SHAPE_HINTS: Record<PersonaKey, readonly string[]> = {
  christal: ['milestone_90_days', 'daily_checklist', 'action_steps'],
  jason: ['revenue_model', 'kill_conditions', 'competitor_gaps'],
  marshall: ['north_star_metric', 'logic_tree', 'assumptions_to_challenge'],
}

function extractJsonPayload(
  raw: string,
  persona: PersonaKey,
): Record<string, unknown> | null {
  if (!raw) return null

  // Strip common markdown fences. `json` language hint is most common, but we
  // also accept a bare fence.
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)\s*```/i)
  const candidates: string[] = []
  if (fenced?.[1]) candidates.push(fenced[1])

  // Also try to locate the first outermost JSON object in the raw string.
  const firstBrace = raw.indexOf('{')
  const lastBrace = raw.lastIndexOf('}')
  if (firstBrace >= 0 && lastBrace > firstBrace) {
    candidates.push(raw.slice(firstBrace, lastBrace + 1))
  }

  const hints = PERSONA_SHAPE_HINTS[persona]

  for (const candidate of candidates) {
    try {
      const parsed = JSON.parse(candidate) as unknown
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        const obj = parsed as Record<string, unknown>
        // Require at least one expected field so we don't accept arbitrary
        // `{something}` text the LLM may have embedded mid-conversation.
        if (hints.some((h) => h in obj)) return obj
      }
    } catch {
      // fall through and try next candidate
    }
  }
  return null
}

function asString(v: unknown): string | null {
  return typeof v === 'string' && v.trim() ? v.trim() : null
}

function asStringArray(v: unknown): string[] {
  if (!Array.isArray(v)) return []
  return v.filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
}

function buildTimeline(
  christal: Record<string, unknown> | null,
  jason: Record<string, unknown> | null,
  marshall: Record<string, unknown> | null,
): TimelineData | null {
  // No structured output anywhere → return null so callers can decide whether
  // to run a dedicated extraction pass (Week 2) or hide the timeline UI.
  if (!christal && !jason && !marshall) return null

  const c = christal as Partial<ChristalInsight> | null
  const j = jason as Partial<JasonInsight> | null
  const m = marshall as Partial<MarshallInsight> | null

  const revenueModel = (j?.revenue_model ?? null) as Partial<JasonInsight['revenue_model']> | null

  return {
    northStar: asString(m?.north_star_metric),
    day90Vision: asString(c?.milestone_90_days),
    dailyChecklist: asStringArray(c?.daily_checklist),
    month6Revenue: asString(revenueModel?.month_6_projection),
    breakEvenCondition: asString(revenueModel?.break_even),
    killConditions: asStringArray(j?.kill_conditions),
  }
}

function parsePersonaSection(raw: string, persona: PersonaKey): PersonaSection {
  const { analysis, actionRaw } = splitAnalysisAndAction(raw)
  const structured = extractJsonPayload(raw, persona)
  return {
    analysis,
    bullets: parseBullets(actionRaw),
    structured,
  }
}

export function extractArtifact(
  messages: ArtifactMessage[],
  projectTitle?: string,
): ArtifactData {
  const firstUser = messages.find((m) => m.role === 'user')
  const idea = firstUser?.content ?? projectTitle ?? ''

  const christalRaw = latestByRole(messages, 'christal')
  const jasonRaw = latestByRole(messages, 'jason')
  const marshallRaw = latestByRole(messages, 'marshall')

  const christal = parsePersonaSection(christalRaw, 'christal')
  const jason = parsePersonaSection(jasonRaw, 'jason')
  const marshall = parsePersonaSection(marshallRaw, 'marshall')

  // Combined next steps — top-1 from each persona so the one-pager stays scannable.
  const nextSteps: string[] = []
  if (christal.bullets[0]) nextSteps.push(christal.bullets[0])
  if (jason.bullets[0]) nextSteps.push(jason.bullets[0])
  if (marshall.bullets[0]) nextSteps.push(marshall.bullets[0])

  // Pull quote — prefer Marshall's opener (first principles tends to be the punchiest), then Jason, then idea.
  const pullQuote =
    firstSoundbite(marshall.analysis) ||
    firstSoundbite(jason.analysis) ||
    firstSoundbite(christal.analysis) ||
    firstSoundbite(idea)

  const title = (projectTitle && projectTitle.trim()) || (idea.length > 48 ? idea.slice(0, 48) + '...' : idea)

  const timeline = buildTimeline(christal.structured, jason.structured, marshall.structured)

  return {
    idea,
    title,
    christal,
    jason,
    marshall,
    nextSteps,
    pullQuote,
    timeline,
  }
}

// ─── Test-only exports ──────────────────────────────────────────────────────
// Exposed for unit tests. Not part of the public module contract.
export const _internals = {
  extractJsonPayload,
  buildTimeline,
  splitAnalysisAndAction,
  parseBullets,
}
