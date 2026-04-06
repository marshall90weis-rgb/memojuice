'use client'

import { motion } from 'framer-motion'
import { TrendingUp, CheckCircle, Flame, ChevronDown, ChevronUp } from 'lucide-react'
import { useState } from 'react'
import type { PersonaConfig } from '@/lib/personas'
import type { ChristalInsight, JasonInsight, MarshallInsight, InsightContent } from '@/types'

interface PersonaCardProps {
  persona: PersonaConfig
  insight: InsightContent
}

function ScoreMeter({ value, color, label }: { value: number; color: string; label: string }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-label uppercase tracking-widest text-white/40">{label}</span>
        <span className="text-sm font-extrabold" style={{ color }}>{value}</span>
      </div>
      <div className="progress-track">
        <motion.div
          className="progress-fill"
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
          style={{ backgroundColor: color }}
        />
      </div>
    </div>
  )
}

function ChristalCard({ insight, color }: { insight: ChristalInsight; color: string }) {
  const [checkedSteps, setCheckedSteps] = useState<Set<string>>(new Set())

  const toggleStep = (id: string) => {
    setCheckedSteps((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <div className="space-y-5">
      <p className="text-white/80 text-sm leading-relaxed italic">"{insight.affirmation}"</p>

      <ScoreMeter value={insight.energy_score} color={color} label="Energy Score" />

      <div className="space-y-2">
        <p className="text-label uppercase tracking-widest text-white/40">15-Min Action Steps</p>
        {insight.action_steps.map((step) => {
          const done = checkedSteps.has(step.id)
          return (
            <button
              key={step.id}
              onClick={() => toggleStep(step.id)}
              className={`w-full flex items-start gap-3 p-3 rounded-btn text-left
                border transition-all duration-150
                ${done
                  ? 'bg-christal/15 border-christal/30'
                  : 'bg-white/5 border-white/8 hover:bg-white/8'
                }`}
            >
              <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 mt-0.5 flex items-center justify-center transition-all duration-150
                ${done ? 'border-christal bg-christal' : 'border-white/30'}`}
              >
                {done && <CheckCircle size={12} className="text-white fill-white" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium ${done ? 'text-white/40 line-through' : 'text-white'}`}>
                  {step.task}
                </p>
                <p className="text-xs text-white/30 mt-0.5">{step.duration} · {step.why}</p>
              </div>
            </button>
          )
        })}
      </div>

      <div className="rounded-card p-3 bg-christal/10 border border-christal/20">
        <p className="text-xs font-bold text-christal uppercase tracking-widest mb-1">Work-Life Tip</p>
        <p className="text-sm text-white/70">{insight.work_life_tip}</p>
      </div>

      <div className="rounded-card p-3 bg-white/5 border border-white/8">
        <p className="text-xs font-bold text-white/40 uppercase tracking-widest mb-1">90-Day Milestone</p>
        <p className="text-sm text-white/80">{insight.milestone_90_days}</p>
      </div>
    </div>
  )
}

function JasonCard({ insight, color }: { insight: JasonInsight; color: string }) {
  const [showKillConds, setShowKillConds] = useState(false)

  return (
    <div className="space-y-5">
      <p className="text-white/80 text-sm leading-relaxed">{insight.cold_take}</p>

      <ScoreMeter value={insight.confidence_score} color={color} label="Confidence Score" />

      <div className="grid grid-cols-3 gap-2">
        {[
          { label: 'TAM', value: insight.market_size.tam },
          { label: 'SAM', value: insight.market_size.sam },
          { label: 'Trend', value: insight.market_size.current_trend },
        ].map(({ label, value }) => (
          <div key={label} className="rounded-card p-2.5 bg-white/5 border border-white/8 text-center">
            <p className="text-label uppercase tracking-widest text-white/30 mb-1">{label}</p>
            <p className="text-xs font-bold text-white">{value}</p>
          </div>
        ))}
      </div>

      <div className="space-y-2">
        <p className="text-label uppercase tracking-widest text-white/40">Competitor Gaps</p>
        {insight.competitor_gaps.map((gap, i) => (
          <div key={i} className="rounded-btn p-3 bg-jason/5 border border-jason/15">
            <div className="flex items-start justify-between gap-2 mb-1">
              <p className="text-xs font-bold text-jason">{gap.competitor}</p>
              <span className="text-label text-red-400 uppercase">Gap</span>
            </div>
            <p className="text-xs text-white/60 mb-1">{gap.weakness}</p>
            <p className="text-xs text-white/80 font-medium">{gap.your_angle}</p>
          </div>
        ))}
      </div>

      <div className="space-y-2">
        <p className="text-label uppercase tracking-widest text-white/40">MVP Timeline</p>
        {insight.mvp_steps.map((step) => (
          <div key={step.week} className="flex gap-3 items-start">
            <div
              className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-extrabold"
              style={{ backgroundColor: `${color}20`, color }}
            >
              W{step.week}
            </div>
            <div className="flex-1 pt-0.5">
              <p className="text-sm font-medium text-white">{step.deliverable}</p>
              <p className="text-xs text-white/40 mt-0.5">{step.cost_estimate} · {step.validation_metric}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-card p-3 bg-jason/10 border border-jason/20">
        <p className="text-xs font-bold text-jason uppercase tracking-widest mb-2">Revenue Model</p>
        <p className="text-sm text-white font-bold">{insight.revenue_model.primary}</p>
        <p className="text-xs text-white/60 mt-1">{insight.revenue_model.pricing} · Break-even: {insight.revenue_model.break_even}</p>
        <p className="text-xs text-jason mt-1 font-semibold">Month 6: {insight.revenue_model.month_6_projection}</p>
      </div>

      <button
        onClick={() => setShowKillConds(!showKillConds)}
        className="w-full flex items-center justify-between p-3 rounded-btn bg-red-500/8 border border-red-500/15 hover:bg-red-500/12 transition-colors"
      >
        <span className="text-xs font-bold text-red-400 uppercase tracking-widest">Kill Conditions</span>
        {showKillConds ? <ChevronUp size={14} className="text-red-400" /> : <ChevronDown size={14} className="text-red-400" />}
      </button>
      {showKillConds && (
        <motion.ul
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-1.5 pl-2"
        >
          {insight.kill_conditions.map((cond, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-white/60">
              <span className="text-red-400 flex-shrink-0 mt-0.5">×</span>
              {cond}
            </li>
          ))}
        </motion.ul>
      )}
    </div>
  )
}

function MarshallCard({ insight, color }: { insight: MarshallInsight; color: string }) {
  return (
    <div className="space-y-5">
      <p className="text-white/80 text-sm leading-relaxed italic">"{insight.essence}"</p>

      <ScoreMeter value={insight.fire_score} color={color} label="Fire Score" />

      <div className="space-y-2">
        <p className="text-label uppercase tracking-widest text-white/40">Assumptions to Challenge</p>
        {insight.assumptions_to_challenge.map((item, i) => (
          <div key={i} className="rounded-btn p-3 bg-white/5 border border-white/8">
            <p className="text-xs text-white/40 line-through mb-1">{item.assumption}</p>
            <p className="text-sm font-medium text-white">{item.reality}</p>
          </div>
        ))}
      </div>

      {/* Logic Tree */}
      <div className="rounded-card p-4 bg-marshall/8 border border-marshall/20">
        <p className="text-label uppercase tracking-widest text-marshall/70 mb-3">Logic Tree</p>
        <div className="space-y-3">
          <div className="font-bold text-marshall text-sm">{insight.logic_tree.root}</div>
          {insight.logic_tree.branches.map((branch) => (
            <div
              key={branch.level}
              className="pl-4 border-l-2 border-marshall/30 space-y-0.5"
              style={{ paddingLeft: `${branch.level * 16}px` }}
            >
              <p className="text-xs font-bold text-white/50">{branch.node}</p>
              <p className="text-sm text-white/80">{branch.insight}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-card p-4 bg-marshall/12 border border-marshall/25">
        <p className="text-xs font-bold text-marshall uppercase tracking-widest mb-1">Bold Reframe</p>
        <p className="text-sm text-white font-semibold leading-relaxed">{insight.bold_reframe}</p>
      </div>

      <div className="rounded-card p-3 bg-white/5 border border-white/8">
        <p className="text-xs font-bold text-white/40 uppercase tracking-widest mb-1">
          {insight.philosophical_principle.name}
        </p>
        <p className="text-sm text-white/80">{insight.philosophical_principle.application}</p>
      </div>

      <div className="flex items-center gap-2 p-3 rounded-btn border border-marshall/20 bg-marshall/5">
        <Flame size={16} className="text-marshall flex-shrink-0" />
        <div>
          <p className="text-label uppercase tracking-widest text-marshall/70 mb-0.5">North Star Metric</p>
          <p className="text-sm font-bold text-white">{insight.north_star_metric}</p>
        </div>
      </div>
    </div>
  )
}

export default function PersonaCard({ persona, insight }: PersonaCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-card border overflow-hidden"
      style={{ borderColor: `${persona.color}30` }}
    >
      {/* Card Header */}
      <div
        className="px-4 py-3 flex items-center justify-between"
        style={{ background: `linear-gradient(135deg, ${persona.color}15, ${persona.color}05)` }}
      >
        <div className="flex items-center gap-2">
          <span className="text-xl">{persona.emoji}</span>
          <div>
            <p className="font-bold text-white text-sm">{persona.name}</p>
            <p className="text-label uppercase tracking-widest" style={{ color: `${persona.color}90` }}>
              {persona.title}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <TrendingUp size={14} style={{ color: persona.color }} />
          <span className="text-xs font-bold" style={{ color: persona.color }}>
            {(insight as ChristalInsight).energy_score
              ?? (insight as JasonInsight).confidence_score
              ?? (insight as MarshallInsight).fire_score}
          </span>
        </div>
      </div>

      {/* Title */}
      <div className="px-4 py-3 border-b" style={{ borderColor: `${persona.color}15` }}>
        <h3 className="font-extrabold text-white text-base tracking-tight">
          {(insight as ChristalInsight).title}
        </h3>
      </div>

      {/* Content */}
      <div className="px-4 py-4">
        {persona.id === 'christal' && (
          <ChristalCard insight={insight as ChristalInsight} color={persona.color} />
        )}
        {persona.id === 'jason' && (
          <JasonCard insight={insight as JasonInsight} color={persona.color} />
        )}
        {persona.id === 'marshall' && (
          <MarshallCard insight={insight as MarshallInsight} color={persona.color} />
        )}
      </div>
    </motion.div>
  )
}
