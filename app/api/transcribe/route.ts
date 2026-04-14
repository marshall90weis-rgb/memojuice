import { NextRequest, NextResponse } from 'next/server'
import Groq from 'groq-sdk'

// POST /api/transcribe
// FormData fields:
//   audio: File — required, .webm/.mp3/.wav etc.
//   lang?: 'zh' | 'en' — optional language hint; omit to let Whisper auto-detect
export async function POST(req: NextRequest) {
  try {
    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json({ error: 'GROQ_API_KEY not configured' }, { status: 500 })
    }

    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

    const formData = await req.formData()
    const audioFile = formData.get('audio') as File | null
    const langField = formData.get('lang')
    const lang = typeof langField === 'string' && (langField === 'zh' || langField === 'en')
      ? langField
      : undefined

    if (!audioFile) {
      return NextResponse.json({ error: 'No audio file provided' }, { status: 400 })
    }

    // Reject obviously-oversized payloads (Whisper has its own limits, but cut early)
    if (audioFile.size > 25 * 1024 * 1024) {
      return NextResponse.json({ error: 'Audio file too large (max 25MB)' }, { status: 413 })
    }

    const transcription = await groq.audio.transcriptions.create({
      file: audioFile,
      model: 'whisper-large-v3',
      response_format: 'json',
      // Pass language only when caller gave a hint; otherwise Whisper auto-detects.
      ...(lang ? { language: lang } : {}),
    })

    return NextResponse.json({ text: transcription.text })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Transcription failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
