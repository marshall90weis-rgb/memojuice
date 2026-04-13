'use client'

import Link from 'next/link'
import { Check, Zap } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'

export default function PricingPage() {
  const { t } = useLanguage()

  return (
    <div className="min-h-screen bg-charcoal px-5 py-16">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <Link href="/" className="inline-flex items-center gap-2 mb-8">
            <div className="w-8 h-8 rounded-xl bg-volt flex items-center justify-center">
              <Zap size={15} className="text-charcoal" fill="currentColor" />
            </div>
            <span className="font-extrabold text-white text-lg">
              Memo<span className="text-volt">Juice</span>
            </span>
          </Link>
          <h1 className="text-3xl font-extrabold text-white mb-3">
            {t.pricing.title}
          </h1>
          <p className="text-white/50 text-base">
            {t.pricing.subtitle}
          </p>
        </div>

        {/* Plans */}
        <div className="grid sm:grid-cols-2 gap-5">
          {/* Free */}
          <div className="rounded-card border border-white/10 bg-white/3 p-6">
            <div className="mb-5">
              <p className="text-xs font-bold uppercase tracking-widest text-white/40 mb-2">Free</p>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-white">$0</span>
                <span className="text-sm text-white/40">{t.pricing.perMonth}</span>
              </div>
            </div>

            <ul className="space-y-3 mb-6">
              {(t.pricing.freeFeatures as string[]).map((f: string) => (
                <li key={f} className="flex items-start gap-2.5">
                  <div className="w-4 h-4 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Check size={9} className="text-white/50" strokeWidth={3} />
                  </div>
                  <span className="text-sm text-white/60">{f}</span>
                </li>
              ))}
            </ul>

            <Link
              href="/projects"
              className="block w-full py-2.5 rounded-pill bg-white/8 border border-white/10 text-white/70 font-semibold text-sm text-center hover:bg-white/12 transition-colors"
            >
              {t.pricing.getStarted}
            </Link>
          </div>

          {/* Pro */}
          <div className="rounded-card border border-volt/40 bg-volt/5 p-6 relative overflow-hidden">
            {/* Glow */}
            <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-volt/10 blur-2xl pointer-events-none" />

            <div className="relative mb-5">
              <div className="flex items-center gap-2 mb-2">
                <p className="text-xs font-bold uppercase tracking-widest text-volt">Pro</p>
                <span className="px-2 py-0.5 rounded-full bg-volt/20 text-volt text-xs font-bold">
                  {t.pricing.recommended}
                </span>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-white">$9</span>
                <span className="text-sm text-white/40">{t.pricing.perMonth}</span>
              </div>
            </div>

            <ul className="relative space-y-3 mb-6">
              {(t.pricing.proFeatures as string[]).map((f: string) => (
                <li key={f} className="flex items-start gap-2.5">
                  <div className="w-4 h-4 rounded-full bg-volt/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Check size={9} className="text-volt" strokeWidth={3} />
                  </div>
                  <span className="text-sm text-white/85">{f}</span>
                </li>
              ))}
            </ul>

            {/* Client-side upgrade button */}
            <form action="/api/stripe/checkout" method="POST">
              <button
                type="submit"
                className="relative w-full py-2.5 rounded-pill bg-volt text-charcoal font-bold text-sm hover:bg-volt/90 active:scale-[0.98] transition-all"
              >
                {t.pricing.upgradeNow}
              </button>
            </form>
          </div>
        </div>

        {/* FAQ */}
        <div className="mt-12 text-center">
          <p className="text-sm text-white/30">
            {t.pricing.faq}{' '}
            <a href="mailto:hello@memojuice.app" className="text-volt/70 hover:text-volt transition-colors">
              hello@memojuice.app
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}
