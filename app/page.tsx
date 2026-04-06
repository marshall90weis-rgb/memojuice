import Link from 'next/link'
import { Mic, TrendingUp, Zap, ChevronRight, Star } from 'lucide-react'
import BottomNav from '@/components/ui/BottomNav'
import { getAllPersonas } from '@/lib/personas'

const RECENT_MEMOS = [
  { id: '1', text: 'I want to start a newsletter about productivity systems for remote workers...', persona: 'christal', score: 85, time: '2h ago' },
  { id: '2', text: 'There is a gap in the market for B2B SaaS tools targeting freelance designers...', persona: 'jason', score: 72, time: '1d ago' },
  { id: '3', text: 'What if the real problem with online courses is not the content but the completion rate...', persona: 'marshall', score: 91, time: '2d ago' },
]

const SCORE_COLORS: Record<string, string> = {
  christal: 'text-christal',
  jason: 'text-jason',
  marshall: 'text-marshall',
}

const BADGE_CLASSES: Record<string, string> = {
  christal: 'persona-badge-christal',
  jason: 'persona-badge-jason',
  marshall: 'persona-badge-marshall',
}

const SCORE_LABELS: Record<string, string> = {
  christal: 'Energy',
  jason: 'Confidence',
  marshall: 'Fire',
}

export default function HomePage() {
  const personas = getAllPersonas()

  return (
    <div className="min-h-screen bg-charcoal dark:bg-[#1A1B1C]">
      {/* Header */}
      <header className="px-5 pt-14 pb-6">
        <div className="flex items-start justify-between max-w-lg mx-auto">
          <div>
            <p className="text-label uppercase tracking-widest text-white/40 mb-1">
              Good morning
            </p>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">
              Memo<span className="text-volt">Juice</span>
            </h1>
          </div>
          <div className="w-10 h-10 rounded-full bg-keep-purple/30 border border-keep-purple/40 flex items-center justify-center">
            <span className="text-sm font-bold text-white/70">M</span>
          </div>
        </div>
      </header>

      <main className="px-5 pb-2 max-w-lg mx-auto space-y-8 page-content">

        {/* Record CTA — Keep-style hero block */}
        <Link href="/record">
          <div className="relative overflow-hidden rounded-card bg-volt p-6 cursor-pointer active:scale-[0.98] transition-transform duration-150">
            {/* Background pulse */}
            <div className="absolute -right-8 -top-8 w-36 h-36 rounded-full bg-white/10" />
            <div className="absolute -right-4 -top-4 w-24 h-24 rounded-full bg-white/10" />

            <div className="relative z-10">
              <div className="w-14 h-14 rounded-full bg-charcoal flex items-center justify-center mb-4 shadow-keep-lg">
                <Mic size={24} className="text-volt" />
              </div>
              <h2 className="text-2xl font-extrabold text-charcoal tracking-tight mb-1">
                Drop a Voice Memo
              </h2>
              <p className="text-charcoal/70 text-sm font-medium">
                Your idea, raw and unfiltered. Let the partners take it from there.
              </p>
            </div>

            <div className="relative z-10 mt-4 flex items-center gap-1.5 text-charcoal/60 text-sm font-semibold">
              <span>Start recording</span>
              <ChevronRight size={16} />
            </div>
          </div>
        </Link>

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-3">
          <div className="stat-block !bg-white/5">
            <span className="stat-value text-white">12</span>
            <span className="stat-label text-white/40">Memos</span>
          </div>
          <div className="stat-block !bg-white/5">
            <span className="stat-value text-white">36</span>
            <span className="stat-label text-white/40">Insights</span>
          </div>
          <div className="stat-block !bg-white/5">
            <div className="flex items-center gap-1">
              <Star size={16} className="text-volt fill-volt" />
              <span className="stat-value text-white">4.8</span>
            </div>
            <span className="stat-label text-white/40">Avg Score</span>
          </div>
        </div>

        {/* Partner Trio */}
        <section>
          <h2 className="text-label uppercase tracking-widest text-white/40 mb-4">
            Your Partner Trio
          </h2>
          <div className="grid grid-cols-3 gap-3">
            {personas.map((persona) => (
              <Link key={persona.id} href={`/record?persona=${persona.id}`}>
                <div className="rounded-card p-3.5 bg-white/5 border border-white/8 text-center cursor-pointer hover:bg-white/8 transition-colors active:scale-95 duration-150">
                  <div className="text-2xl mb-2">{persona.emoji}</div>
                  <p className="font-bold text-white text-sm">{persona.name}</p>
                  <p className="text-xs text-white/40 mt-0.5 leading-tight">{persona.zodiac}</p>
                  <div
                    className="mt-2 w-full h-0.5 rounded-full"
                    style={{ backgroundColor: persona.color, opacity: 0.5 }}
                  />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Recent Memos */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-label uppercase tracking-widest text-white/40">
              Recent Insights
            </h2>
            <Link href="/insights" className="text-xs font-semibold text-volt/80 hover:text-volt transition-colors">
              View all
            </Link>
          </div>

          <div className="space-y-3">
            {RECENT_MEMOS.map((memo) => (
              <div key={memo.id} className="rounded-card p-4 bg-white/5 border border-white/8 cursor-pointer hover:bg-white/8 transition-colors active:scale-[0.99] duration-150">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <span className={`persona-badge ${BADGE_CLASSES[memo.persona]}`}>
                    {memo.persona}
                  </span>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <TrendingUp size={12} className={SCORE_COLORS[memo.persona]} />
                    <span className={`text-sm font-bold ${SCORE_COLORS[memo.persona]}`}>
                      {memo.score}
                    </span>
                    <span className="text-xs text-white/30">{SCORE_LABELS[memo.persona]}</span>
                  </div>
                </div>
                <p className="text-sm text-white/70 line-clamp-2 leading-relaxed">
                  {memo.text}
                </p>
                <p className="text-xs text-white/30 mt-2">{memo.time}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Feature Hint */}
        <div className="rounded-card p-4 bg-keep-purple/10 border border-keep-purple/20 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-keep-purple/20 flex items-center justify-center flex-shrink-0">
            <Zap size={18} className="text-keep-purple-light" />
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Jason has live market data</p>
            <p className="text-xs text-white/40 mt-0.5">Real-time competitor & trend analysis via Tavily search</p>
          </div>
        </div>

      </main>

      <BottomNav />
    </div>
  )
}
