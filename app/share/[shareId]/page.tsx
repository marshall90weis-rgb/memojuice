import { notFound } from 'next/navigation'
import { cookies } from 'next/headers'
import Link from 'next/link'
import { getSharedAnalysis } from '@/lib/supabase-auth'
import { Zap, ArrowRight } from 'lucide-react'
import { TEXT, type Lang } from '@/lib/i18n'

const PERSONA_COLORS: Record<string, string> = {
  christal: '#A78BFA',
  jason: '#34D399',
  marshall: '#F59E0B',
}

const PERSONA_NAMES: Record<string, string> = {
  christal: 'Christal',
  jason: 'Jason',
  marshall: 'Marshall',
}

interface Message {
  id: string
  role: string
  content: string
  created_at: string
}

interface Props {
  params: Promise<{ shareId: string }>
}

export default async function SharePage({ params }: Props) {
  const { shareId } = await params
  const result = await getSharedAnalysis(shareId)

  if (!result) notFound()

  const { messages } = result
  const cookieStore = await cookies()
  const lang = (cookieStore.get('mj_lang')?.value ?? 'zh') as Lang
  const t = TEXT[lang]

  return (
    <div className="min-h-screen bg-charcoal">
      {/* CTA header */}
      <div className="bg-volt/10 border-b border-volt/20 px-5 py-3">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap size={14} className="text-volt" fill="currentColor" />
            <span className="text-sm text-white/70">{t.share.ctaQuestion}</span>
          </div>
          <Link
            href="/"
            className="flex items-center gap-1 text-sm font-bold text-volt hover:text-volt/80 transition-colors"
          >
            {t.share.tryFree}
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-5 py-8">
        {/* Logo */}
        <div className="flex items-center gap-2 mb-8">
          <div className="w-8 h-8 rounded-xl bg-volt flex items-center justify-center">
            <Zap size={15} className="text-charcoal" fill="currentColor" />
          </div>
          <span className="font-extrabold text-white text-lg">
            Memo<span className="text-volt">Juice</span>
          </span>
        </div>

        <h1 className="text-xl font-extrabold text-white mb-2">{t.share.analysisTitle}</h1>
        <p className="text-sm text-white/40 mb-8">{t.share.analysisBy}</p>

        {/* Messages */}
        <div className="space-y-4">
          {messages.map((msg: Message) => {
            if (msg.role === 'user') {
              return (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-[80%] rounded-card rounded-br-sm bg-volt/15 border border-volt/25 px-4 py-3">
                    <p className="text-sm text-white leading-relaxed">{msg.content}</p>
                  </div>
                </div>
              )
            }

            const color = PERSONA_COLORS[msg.role] ?? '#ffffff'
            const name = PERSONA_NAMES[msg.role] ?? msg.role

            return (
              <div key={msg.id} className="flex gap-3">
                <div
                  className="w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold mt-1"
                  style={{ background: `${color}25`, color, border: `1px solid ${color}40` }}
                >
                  {name[0]}
                </div>
                <div className="flex-1 rounded-card rounded-tl-sm bg-white/5 border border-white/8 px-4 py-3">
                  <p className="text-xs font-bold mb-1.5" style={{ color }}>{name}</p>
                  <p className="text-sm text-white/85 leading-relaxed whitespace-pre-wrap">
                    {msg.content}
                  </p>
                </div>
              </div>
            )
          })}
        </div>

        {/* Bottom CTA */}
        <div className="mt-10 rounded-card bg-volt/10 border border-volt/25 p-5 text-center">
          <p className="text-sm font-bold text-white mb-1">{t.share.analyzeYours}</p>
          <p className="text-xs text-white/50 mb-4">{t.share.freeStart}</p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-pill bg-volt text-charcoal font-bold text-sm hover:bg-volt/90 transition-colors"
          >
            <Zap size={14} fill="currentColor" />
            {t.share.tryFree}
          </Link>
        </div>
      </div>
    </div>
  )
}
