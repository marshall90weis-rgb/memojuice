import { describe, it, expect } from 'vitest'
import {
  extractArtifact,
  _internals,
  type ArtifactMessage,
} from '@/lib/artifact'

const { extractJsonPayload, buildTimeline, splitAnalysisAndAction, parseBullets } = _internals

// ─── JSON payload extraction ────────────────────────────────────────────────

describe('extractJsonPayload', () => {
  it('returns null for empty input', () => {
    expect(extractJsonPayload('', 'christal')).toBeNull()
  })

  it('parses a raw JSON object', () => {
    const raw = JSON.stringify({
      milestone_90_days: 'Hit $500 MRR',
      daily_checklist: ['Ship', 'Tweet'],
    })
    const result = extractJsonPayload(raw, 'christal')
    expect(result).not.toBeNull()
    expect(result?.milestone_90_days).toBe('Hit $500 MRR')
  })

  it('parses JSON wrapped in a ```json fence', () => {
    const raw = '```json\n{"north_star_metric": "DAU > 100"}\n```'
    const result = extractJsonPayload(raw, 'marshall')
    expect(result?.north_star_metric).toBe('DAU > 100')
  })

  it('parses JSON wrapped in a bare ``` fence', () => {
    const raw = '```\n{"revenue_model": {"break_even": "200 users"}}\n```'
    const result = extractJsonPayload(raw, 'jason')
    expect(result).not.toBeNull()
  })

  it('returns null when JSON lacks any expected persona fields', () => {
    // An unrelated JSON blob should not be mistaken for persona output
    const raw = '{"foo": "bar", "baz": 42}'
    expect(extractJsonPayload(raw, 'christal')).toBeNull()
  })

  it('returns null for conversational text with no JSON', () => {
    const raw = '这是一个很棒的想法，建议你先做 MVP 验证。---ACTION---\n· 上线 landing'
    expect(extractJsonPayload(raw, 'christal')).toBeNull()
  })

  it('returns null when JSON is malformed', () => {
    const raw = '{this is not valid json'
    expect(extractJsonPayload(raw, 'christal')).toBeNull()
  })

  it('extracts JSON embedded within surrounding text', () => {
    const raw = `Sure, here's the analysis:\n{"milestone_90_days": "Launch", "energy_score": 85}\nLet me know if you want details.`
    const result = extractJsonPayload(raw, 'christal')
    expect(result?.milestone_90_days).toBe('Launch')
  })

  it('recovers first object when wrapped in a top-level array', () => {
    // LLMs occasionally wrap their output in an array by mistake. Our fallback
    // scans for the first outermost `{…}` block, so we still extract the
    // persona payload rather than dropping it.
    const raw = '[{"milestone_90_days": "x"}]'
    const result = extractJsonPayload(raw, 'christal')
    expect(result?.milestone_90_days).toBe('x')
  })
})

// ─── buildTimeline ──────────────────────────────────────────────────────────

describe('buildTimeline', () => {
  it('returns null when all three personas have no structured output', () => {
    expect(buildTimeline(null, null, null)).toBeNull()
  })

  it('extracts Christal fields correctly', () => {
    const c = {
      milestone_90_days: 'Reach $500 MRR',
      daily_checklist: ['Morning tweet', 'Ship a feature', '', 'Reply to users'],
    }
    const tl = buildTimeline(c, null, null)
    expect(tl).not.toBeNull()
    expect(tl?.day90Vision).toBe('Reach $500 MRR')
    // Empty strings filtered out
    expect(tl?.dailyChecklist).toEqual(['Morning tweet', 'Ship a feature', 'Reply to users'])
    expect(tl?.northStar).toBeNull()
  })

  it('extracts Jason revenue_model and kill_conditions', () => {
    const j = {
      revenue_model: {
        break_even: '200 paying users',
        month_6_projection: '$3000 MRR',
      },
      kill_conditions: ['No signups in 30 days', 'CAC > LTV after 90 days'],
    }
    const tl = buildTimeline(null, j, null)
    expect(tl?.breakEvenCondition).toBe('200 paying users')
    expect(tl?.month6Revenue).toBe('$3000 MRR')
    expect(tl?.killConditions).toHaveLength(2)
  })

  it('extracts Marshall north_star_metric', () => {
    const m = { north_star_metric: 'Time from idea → first paying user' }
    const tl = buildTimeline(null, null, m)
    expect(tl?.northStar).toBe('Time from idea → first paying user')
  })

  it('trims whitespace-only strings to null', () => {
    const c = { milestone_90_days: '   ' }
    const tl = buildTimeline(c, null, null)
    expect(tl?.day90Vision).toBeNull()
  })

  it('returns defaults for missing nested fields', () => {
    const j = { competitor_gaps: [] } // structured but no revenue_model
    const tl = buildTimeline(null, j, null)
    expect(tl).not.toBeNull()
    expect(tl?.breakEvenCondition).toBeNull()
    expect(tl?.month6Revenue).toBeNull()
    expect(tl?.killConditions).toEqual([])
  })
})

// ─── splitAnalysisAndAction + parseBullets (regression) ─────────────────────

describe('splitAnalysisAndAction', () => {
  it('splits on ---ACTION--- delimiter', () => {
    const raw = 'Main analysis here.\n---ACTION---\n· Ship MVP\n· Talk to users'
    const { analysis, actionRaw } = splitAnalysisAndAction(raw)
    expect(analysis).toBe('Main analysis here.')
    expect(actionRaw).toContain('Ship MVP')
  })

  it('returns empty actionRaw when no separator present', () => {
    const { analysis, actionRaw } = splitAnalysisAndAction('just analysis text')
    expect(analysis).toBe('just analysis text')
    expect(actionRaw).toBe('')
  })
})

describe('parseBullets', () => {
  it('handles · bullet prefix', () => {
    expect(parseBullets('· First\n· Second')).toEqual(['First', 'Second'])
  })

  it('handles numbered list', () => {
    expect(parseBullets('1. First\n2. Second')).toEqual(['First', 'Second'])
  })

  it('caps at 6 bullets', () => {
    const many = Array.from({ length: 10 }, (_, i) => `- Item ${i}`).join('\n')
    expect(parseBullets(many)).toHaveLength(6)
  })
})

// ─── Full extractArtifact integration ──────────────────────────────────────

describe('extractArtifact with timeline', () => {
  function msg(id: string, role: string, content: string): ArtifactMessage {
    return { id, role, content }
  }

  it('returns null timeline for conversational-only output', () => {
    const messages: ArtifactMessage[] = [
      msg('1', 'user', 'AI resume tool idea'),
      msg('2', 'christal', '这个想法很棒！先做一个 landing page。\n---ACTION---\n· Ship landing'),
      msg('3', 'jason', '市场需求真实，但竞争激烈。先测试愿付费意愿。\n---ACTION---\n· Test pricing'),
      msg('4', 'marshall', '核心问题：简历本质是个人故事的压缩。'),
    ]
    const artifact = extractArtifact(messages)
    expect(artifact.timeline).toBeNull()
    // Free-form output still populates analysis/bullets
    expect(artifact.christal.bullets).toContain('Ship landing')
    expect(artifact.marshall.analysis).toContain('核心问题')
  })

  it('populates timeline when personas emit JSON', () => {
    const christalJson = JSON.stringify({
      title: 'AI Resume Co-pilot',
      milestone_90_days: 'Ship v1 and hit $500 MRR',
      daily_checklist: ['Morning review', 'Customer call'],
      action_steps: [],
    })
    const jasonJson = JSON.stringify({
      title: 'Resume AI Market',
      revenue_model: {
        break_even: '100 paying users',
        month_6_projection: '$2000 MRR',
      },
      kill_conditions: ['No organic signups by D30'],
      competitor_gaps: [],
    })
    const marshallJson = JSON.stringify({
      title: 'Essence of Hiring',
      north_star_metric: 'Time-to-interview per user',
      logic_tree: { root: 'hiring', branches: [] },
      assumptions_to_challenge: [],
    })

    const messages: ArtifactMessage[] = [
      msg('1', 'user', 'AI resume tool'),
      msg('2', 'christal', christalJson),
      msg('3', 'jason', jasonJson),
      msg('4', 'marshall', marshallJson),
    ]

    const artifact = extractArtifact(messages)
    expect(artifact.timeline).not.toBeNull()
    expect(artifact.timeline?.day90Vision).toBe('Ship v1 and hit $500 MRR')
    expect(artifact.timeline?.northStar).toBe('Time-to-interview per user')
    expect(artifact.timeline?.breakEvenCondition).toBe('100 paying users')
    expect(artifact.timeline?.killConditions).toEqual(['No organic signups by D30'])
    expect(artifact.timeline?.dailyChecklist).toHaveLength(2)
  })

  it('mixes free-form + JSON across personas', () => {
    // Christal speaks conversationally; Marshall emits JSON.
    const marshallJson = JSON.stringify({
      north_star_metric: 'DAU',
      logic_tree: { root: '', branches: [] },
    })
    const messages: ArtifactMessage[] = [
      msg('1', 'user', 'idea'),
      msg('2', 'christal', '先做起来！---ACTION---\n· 写一条推文'),
      msg('3', 'marshall', marshallJson),
    ]
    const artifact = extractArtifact(messages)
    expect(artifact.timeline).not.toBeNull()
    expect(artifact.timeline?.northStar).toBe('DAU')
    expect(artifact.timeline?.day90Vision).toBeNull() // Christal had no JSON
    expect(artifact.christal.bullets).toEqual(['写一条推文'])
  })
})
