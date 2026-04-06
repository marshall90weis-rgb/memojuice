'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Mic, Square, Loader2, Check, AlertCircle } from 'lucide-react'
import type { RecordingState } from '@/types'

interface RecorderProps {
  onTranscript: (text: string) => void
  disabled?: boolean
}

const WAVEFORM_BARS = 18

export default function Recorder({ onTranscript, disabled = false }: RecorderProps) {
  const [state, setState] = useState<RecordingState>({
    status: 'idle',
    duration: 0,
  })
  const [amplitudes, setAmplitudes] = useState<number[]>(Array(WAVEFORM_BARS).fill(0.15))

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const animFrameRef = useRef<number | null>(null)
  const streamRef = useRef<MediaStream | null>(null)

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopAll()
    }
  }, [])

  const stopAll = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current)
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
  }, [])

  const animateWaveform = useCallback((analyser: AnalyserNode) => {
    const dataArray = new Uint8Array(analyser.frequencyBinCount)

    const tick = () => {
      analyser.getByteFrequencyData(dataArray)
      const bars = Array.from({ length: WAVEFORM_BARS }, (_, i) => {
        const idx = Math.floor((i / WAVEFORM_BARS) * dataArray.length * 0.6)
        const raw = dataArray[idx] / 255
        return Math.max(0.1, raw * 0.9 + Math.random() * 0.1)
      })
      setAmplitudes(bars)
      animFrameRef.current = requestAnimationFrame(tick)
    }

    animFrameRef.current = requestAnimationFrame(tick)
  }, [])

  const startRecording = useCallback(async () => {
    if (disabled) return

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream

      // Setup analyser for waveform
      const audioCtx = new AudioContext()
      const source = audioCtx.createMediaStreamSource(stream)
      const analyser = audioCtx.createAnalyser()
      analyser.fftSize = 256
      source.connect(analyser)
      analyserRef.current = analyser
      animateWaveform(analyser)

      const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm' })
      mediaRecorderRef.current = recorder
      chunksRef.current = []

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data)
      }

      recorder.onstop = async () => {
        stopAll()
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
        await transcribe(blob)
      }

      recorder.start(100)

      // Duration timer
      let secs = 0
      timerRef.current = setInterval(() => {
        secs++
        setState((s) => ({ ...s, duration: secs }))
        // Auto-stop at 3 minutes
        if (secs >= 180) stopRecording()
      }, 1000)

      setState({ status: 'recording', duration: 0 })
    } catch (err) {
      setState({ status: 'error', duration: 0, error: 'Microphone permission denied' })
    }
  }, [disabled, animateWaveform, stopAll])

  const stopRecording = useCallback(() => {
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
    if (timerRef.current) clearInterval(timerRef.current)
    setAmplitudes(Array(WAVEFORM_BARS).fill(0.15))

    if (mediaRecorderRef.current?.state === 'recording') {
      setState((s) => ({ ...s, status: 'processing' }))
      mediaRecorderRef.current.stop()
    }
  }, [])

  const transcribe = useCallback(async (blob: Blob) => {
    setState((s) => ({ ...s, status: 'processing' }))
    try {
      const formData = new FormData()
      formData.append('audio', blob, 'memo.webm')

      const res = await fetch('/api/transcribe', { method: 'POST', body: formData })
      if (!res.ok) throw new Error('Transcription failed')

      const { text } = await res.json()
      setState((s) => ({ ...s, status: 'done', transcript: text }))
      onTranscript(text)
    } catch {
      setState({ status: 'error', duration: 0, error: 'Transcription failed. Try typing instead.' })
    }
  }, [onTranscript])

  const reset = useCallback(() => {
    setState({ status: 'idle', duration: 0 })
    setAmplitudes(Array(WAVEFORM_BARS).fill(0.15))
  }, [])

  const formatDuration = (secs: number) => {
    const m = Math.floor(secs / 60)
    const s = secs % 60
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  const isRecording = state.status === 'recording'
  const isProcessing = state.status === 'processing'
  const isDone = state.status === 'done'
  const isError = state.status === 'error'

  return (
    <div className="flex flex-col items-center gap-8">

      {/* Waveform Visualizer */}
      <div className="h-16 flex items-center gap-0.5 px-4">
        <AnimatePresence>
          {isRecording ? (
            Array.from({ length: WAVEFORM_BARS }, (_, i) => (
              <motion.div
                key={i}
                className="w-1 rounded-pill bg-volt"
                animate={{ scaleY: amplitudes[i] }}
                transition={{ duration: 0.08, ease: 'linear' }}
                style={{ height: '100%', transformOrigin: 'center' }}
              />
            ))
          ) : (
            Array.from({ length: WAVEFORM_BARS }, (_, i) => (
              <div
                key={i}
                className="w-1 rounded-pill bg-white/10"
                style={{ height: `${(Math.sin(i * 0.8) * 0.3 + 0.4) * 100}%` }}
              />
            ))
          )}
        </AnimatePresence>
      </div>

      {/* Duration / Status text */}
      <div className="text-center min-h-[2rem]">
        {isRecording && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2"
          >
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span className="text-lg font-mono font-bold text-white">
              {formatDuration(state.duration)}
            </span>
            <span className="text-sm text-white/40">max 3:00</span>
          </motion.div>
        )}
        {isProcessing && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-white/60 text-sm">
            Transcribing with Groq Whisper...
          </motion.p>
        )}
        {isDone && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-volt text-sm font-semibold">
            Got it — picking your partner
          </motion.p>
        )}
        {isError && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-400 text-sm">
            {state.error}
          </motion.p>
        )}
      </div>

      {/* Main Record Button — Keep Workout Style */}
      <div className="relative flex items-center justify-center w-36 h-36">
        {/* Pulse rings (only when recording) */}
        {isRecording && (
          <>
            <motion.div
              className="absolute inset-0 rounded-full border-2 border-volt/40"
              animate={{ scale: [1, 1.3], opacity: [0.6, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'easeOut' }}
            />
            <motion.div
              className="absolute inset-0 rounded-full border-2 border-volt/25"
              animate={{ scale: [1, 1.55], opacity: [0.4, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'easeOut', delay: 0.4 }}
            />
          </>
        )}

        {/* Button */}
        <motion.button
          onClick={isRecording ? stopRecording : isError ? reset : isDone ? reset : startRecording}
          disabled={isProcessing || disabled}
          whileTap={{ scale: 0.92 }}
          className={`
            relative z-10 w-28 h-28 rounded-full flex items-center justify-center
            font-bold transition-colors duration-200 shadow-keep-lg
            disabled:opacity-40 disabled:cursor-not-allowed
            ${isRecording
              ? 'bg-red-500 hover:bg-red-600'
              : isDone
              ? 'bg-volt hover:bg-volt-dark'
              : isError
              ? 'bg-white/10 hover:bg-white/15 border border-red-500/40'
              : 'bg-volt hover:bg-volt-dark'
            }
          `}
        >
          {isProcessing ? (
            <Loader2 size={32} className="text-white animate-spin" />
          ) : isRecording ? (
            <Square size={28} className="text-white fill-white" />
          ) : isDone ? (
            <Check size={32} className="text-charcoal" strokeWidth={3} />
          ) : isError ? (
            <AlertCircle size={28} className="text-red-400" />
          ) : (
            <Mic size={32} className="text-charcoal" strokeWidth={2.5} />
          )}
        </motion.button>
      </div>

      {/* Hint */}
      <p className="text-xs text-white/25 text-center max-w-[200px] leading-relaxed">
        {isRecording
          ? 'Tap to stop and analyze'
          : isProcessing
          ? 'Hang tight...'
          : isDone
          ? 'Tap to record another'
          : 'Tap to start recording your idea'}
      </p>
    </div>
  )
}
