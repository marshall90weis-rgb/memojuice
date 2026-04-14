// Extract structured artifact sections from a project's conversation.
// Maps the last analysis round to a one-pager structure:
//   - idea       → user's first message
//   - marshall   → Marshall's latest reply (first-principles / problem framing)
//   - jason      → Jason's latest reply (market take)
//   - christal   → Christal's latest reply (execution / MVP path)
//   - nextSteps  → combined action plan bullets from the action-plan section
//   - pullQuote  → strongest soundbite (first sentence of Marshall's reply)
//
// No extra LLM calls — pure parsing of existing ---ACTION--- delimiter.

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
}

export interface ArtifactData {
  idea: string
  title: string
  christal: PersonaSection
  jason: PersonaSection
  marshall: PersonaSection
  nextSteps: string[]
  pullQuote: string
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

/** Parse bullet lines from an action block. Handles `-`, `*`, `1.`, `•`, and plain newlines. */
function parseBullets(actionRaw: string): string[] {
  if (!actionRaw) return []
  return actionRaw
    .split(/\n+/)
    .map((l) => l.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, '').trim())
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

export function extractArtifact(
  messages: ArtifactMessage[],
  projectTitle?: string,
): ArtifactData {
  const firstUser = messages.find((m) => m.role === 'user')
  const idea = firstUser?.content ?? projectTitle ?? ''

  const christalRaw = latestByRole(messages, 'christal')
  const jasonRaw = latestByRole(messages, 'jason')
  const marshallRaw = latestByRole(messages, 'marshall')

  const christal = (() => {
    const { analysis, actionRaw } = splitAnalysisAndAction(christalRaw)
    return { analysis, bullets: parseBullets(actionRaw) }
  })()
  const jason = (() => {
    const { analysis, actionRaw } = splitAnalysisAndAction(jasonRaw)
    return { analysis, bullets: parseBullets(actionRaw) }
  })()
  const marshall = (() => {
    const { analysis, actionRaw } = splitAnalysisAndAction(marshallRaw)
    return { analysis, bullets: parseBullets(actionRaw) }
  })()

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

  return {
    idea,
    title,
    christal,
    jason,
    marshall,
    nextSteps,
    pullQuote,
  }
}
